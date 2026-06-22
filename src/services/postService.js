// services/postService.js
import {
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
  getDocs,
  where,
} from '@react-native-firebase/firestore';
import { getAuth } from '@react-native-firebase/auth';

import { uploadImageToCloudinary } from './cloudinaryService'
import { fetchUser } from './userService';

const db = getFirestore();
const auth = getAuth();



export const createPost = async (imageUri, caption, location) => {
  const currentUser = await fetchUser();
  const uid = auth.currentUser?.uid;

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

const safeCaption = caption || "";
const hashtags = safeCaption.match(/#\w+/g)?.map(h => h.slice(1)) || [];
    await setDoc(newPostDocRef, {
      postId,
      userId: uid,
      username: currentUser.username || 'Anonymous',
      profilePicture: currentUser.profilePicture || '',
      initial : currentUser.initial,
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

export const fetchPosts = async () => {
  try {
    const q = query(
      collection(db, 'posts'),
      orderBy('createdAt', 'desc')
    );

    const snapshot = await getDocs(q);

    const posts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));
    return posts;
  } catch (error) {
    console.error('Error fetching posts from Firestore:', error.message);
    return [];
  }
};

export const fetchCurrentUserPosts = async (uid) => {

  if (!uid) return [];

  try {
    const q = query(
      collection(db, 'posts'),
      where('userId', '==', uid)
    );

    const querySnapshot = await getDocs(q);

    const posts = querySnapshot.docs.map(dc => ({
      id: dc.id,
      ...dc.data(),
    }));

    return posts;
  } catch (error) {
    console.log(error.message);
    return [];
  }
};

// ── Real-time listener (live updates) ──────────────────────
export const subscribeToPosts = callback => {
  const q = query(
    collection(db, 'posts'),
    orderBy('createdAt', 'desc'),
    limit(20),
  );
  return onSnapshot(q, snapshot => {
    const posts = snapshot.docs.map(docs => ({ id: docs.id, ...docs.data() }));
    callback(posts);
  });
};
