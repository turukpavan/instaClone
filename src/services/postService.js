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

import uploadImageToCloudinary from './cloudinaryService'

const db = getFirestore();
const auth = getAuth();
 const currentUser = auth.currentUser;
  const uid = currentUser.uid;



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

export const fetchPosts = async () => {
  try {
    const snapshot = await firestore()
      .collection('posts')
      .orderBy('createdAt', 'desc') // Or whichever field you use
      .get();

    // 🚫 If you just return snapshot, or snapshot.docs, it won't work correctly
    //  You must map each document down to its raw object data!
    const posts = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));

    console.log("🔥 Raw Firebase Data Fetched:", posts); // Add this log to debug!
    return posts; 
  } catch (error) {
    console.error("Error fetching posts from Firestore:", error);
    return []; // Return empty array so the hook fallback kicks in safely
  }
};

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
