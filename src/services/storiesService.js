import {
  collection,
  doc,
  getDocs,
  getFirestore,
  increment,
  serverTimestamp,
  setDoc,
  query,
  where,
} from '@react-native-firebase/firestore';
import { uploadImageToCloudinary } from './cloudinaryService';
import { fetchUser } from './userService';
import { getAuth } from '@react-native-firebase/auth';

const db = getFirestore();

export const createStory = async imageUri => {
  const currentUser = await fetchUser();
  const uid = currentUser?.uid;

  if (!currentUser) {
    throw new Error('User must be logged in');
  }

  const storiesCollectionRef = collection(db, 'stories');
  const newStoryDocRef = doc(storiesCollectionRef);
  const storyId = newStoryDocRef.id;

  try {
    const fileName = `${uid}_${storyId}`;
    const imageUrl = await uploadImageToCloudinary(imageUri, fileName);

    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    await setDoc(newStoryDocRef, {
      storyId,
      userId: uid,
      username: currentUser.username || '',
      profilePicture: currentUser.profilePicture || '',
      initial: currentUser.initial || '?',
      imageUrl,
      likes: [],
      likesCount: 0,
      commentsCount: 0,
      createdAt: serverTimestamp(),
      expiresAt,
    });

    await setDoc(
      doc(db, 'users', uid),
      {
        storiesCount: increment(1),
      },
      { merge: true },
    );

    return { storyId, imageUrl };
  } catch (error) {
    console.error('❌ createStory failed:', error);
    throw error;
  }
};

export const fetchStories = async () => {
  try {
    const uid = getAuth().currentUser?.uid
    const currentUser = await fetchUser(uid);
    if (!currentUser) return [];

    const now = new Date();

    const q = query(
      collection(db, 'stories'),
      where('expiresAt', '>', now),
    );

    const snapshot = await getDocs(q);

    const groupedStories = {};
    let hasMyStory = false;

    snapshot.forEach(doc => {
      const story = doc.data();

      if (!groupedStories[story.userId]) {
        groupedStories[story.userId] = {
          id: story.userId,
          username: story.username,
          imageUrl: story.imageUrl,
          initial: story.initial,
          userId: story.userId,
          profilePicture: story.profilePicture,
          hasStory: true,
        };
      }

      if (story.userId === currentUser.uid) {
        hasMyStory = true;
      }
    });

    let storiesArray = Object.values(groupedStories);

    const myStoryIndex = storiesArray.findIndex(
      story => story.userId === currentUser.uid,
    );

    if (myStoryIndex !== -1) {
      const myStory = storiesArray.splice(myStoryIndex, 1)[0];

      storiesArray.unshift({
        ...myStory,
        isYou: true,
        hasStory: hasMyStory,
        username: 'Your Story',
      });
    } else {
      storiesArray.unshift({
        id: currentUser.uid,
        userId: currentUser.uid,
        username: 'Your Story',
        profilePicture: currentUser.profilePicture || '',
        initial: currentUser.initial || '?',
        isYou: true,
        hasStory: false,
      });
    }

    return storiesArray;
  } catch (error) {
    console.log('❌ fetchStories failed:', error);
    return [];
  }
};