// services/postService.js
import firestore, {
  getFirestore,
  collection,
  doc,
  setDoc,
  updateDoc,
  increment,
  serverTimestamp,
  query,
  orderBy,
  limit,
  onSnapshot,
} from '@react-native-firebase/firestore';
import { getAuth } from '@react-native-firebase/auth';
import {
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_UPLOAD_PRESET,
} from '../config/cloudinary';

const db = getFirestore();
const auth = getAuth();
 const currentUser = auth.currentUser;
  const uid = currentUser.uid;

const getMimeType = uri => {
  const extension = uri.split('.').pop()?.toLowerCase() || '';
  switch (extension) {
    case 'png':
      return 'image/png';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'gif':
      return 'image/gif';
    case 'heic':
      return 'image/heic';
    case 'webp':
      return 'image/webp';
    default:
      return 'image/jpeg';
  }
};

const uploadImageToCloudinary = async (imageUri, uploadName) => {
  const uploadUrl = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
  const formData = new FormData();
  formData.append('file', {
    uri: imageUri,
    type: getMimeType(imageUri),
    name: uploadName, // Cloudinary reads the mime-type stream, so this can just be the base name
  });
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('public_id', uploadName); // 💡 Cloudinary automatically appends the extension to the public_id
  formData.append('folder', 'instaclone/posts');

  const response = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
  });

  const result = await response.json();
  if (!response.ok) {
    const message = result.error?.message || 'Cloudinary upload failed';
    throw new Error(message);
  }

  return result.secure_url || result.url;
};

export const createPost = async (imageUri, caption, location) => {
 
  if (!currentUser) throw new Error('User must be logged in');


  const postsCollectionRef = collection(db, 'posts');
  const newPostDocRef = doc(postsCollectionRef);
  const postId = newPostDocRef.id;

  try {
    // 💡 FIXED: Remove the manual extension append step.
    // Cloudinary will infer the type safely from the file's multipart blob data.
    const fileName = `${uid}_${postId}`;

    const imageUrl = await uploadImageToCloudinary(imageUri, fileName);
    console.log('✅ Image uploaded to Cloudinary:', imageUrl);

    const hashtags = caption.match(/#\w+/g)?.map(h => h.slice(1)) || [];

    await setDoc(newPostDocRef, {
      postId,
      userId: uid,
      username: currentUser.displayName || 'Anonymous',
      userAvatar: currentUser.photoURL || '',
      imageUrl,
      caption,
      hashtags,
      likes: [],
      likesCount: 0,
      commentsCount: 0,
      location: location,
      createdAt: serverTimestamp(),
    });

    const userDocRef = doc(db, 'users', uid);
    await updateDoc(userDocRef, {
      postsCount: increment(1),
    });

    console.log('✅ Post created with id:', postId);
    return { postId, imageUrl };
  } catch (error) {
    console.error('❌ createPost failed:', error);
    throw error;
  }
};

export  const fetchPosts = async () => {
    try {
      const snapshot = await firestore()
        .collection('posts')
        .get()

      const allPosts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }))

      console.log(allPosts)
    } catch (error) {
      console.log(error.message)
    }
  }

 export  const fetchCurrentUserPosts = async () => {
    try {
      const snapshot = await firestore()
        .collection('posts')
        .where('userId', '==', uid)
        .get()

      const userPosts = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      }))

      return userPosts
    } catch (error) {
      console.log(error.message)
    }
  }

// ── Real-time listener (live updates) ──────────────────────
export const subscribeToPosts = callback => {
  const q = query(
    collection(db, 'posts'),
    orderBy('createdAt', 'desc'),
    limit(20),
  );
  return onSnapshot(q, snapshot => {
    const posts = snapshot.docs.map(docs => ({ id: docs.id, ...docs.data() }));
    console.log(posts, "posts");
    callback(posts);
  });
};
