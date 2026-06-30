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

/**
 * Creates a brand new ephemeral user story asset and updates individual metrics
 */
export const createStory = async (imageUri) => {
  // Pull current authenticated context token safely
  const uid = getAuth().currentUser?.uid;
  if (!uid) throw new Error('Authentication expired. Please log in again.');

  const currentUser = await fetchUser(uid);
  if (!currentUser) {
    throw new Error('User profile record data missing.');
  }

  const storiesCollectionRef = collection(db, 'stories');
  const newStoryDocRef = doc(storiesCollectionRef);
  const storyId = newStoryDocRef.id;

  try {
    const fileName = `${uid}_${storyId}`;
    const imageUrl = await uploadImageToCloudinary(imageUri, fileName);

    // Calculate dynamic 24-hour expiration window anchors securely
    const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    // Write ephemeral story node details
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

    // Update aggregate metrics cleanly via deep identifier merges
    await setDoc(
      doc(db, 'users', uid),
      {
        storiesCount: increment(1),
      },
      { merge: true },
    );

    return { storyId, imageUrl };
  } catch (error) {
    throw new Error(error.message || 'Failed to upload story. Please try again.');
  }
};

/**
 * Fetches, filters, and bundles unexpired active globally mapped stories
 */
export const fetchStories = async () => {
  try {
    const uid = getAuth().currentUser?.uid;
    if (!uid) return [];

    const currentUser = await fetchUser(uid);
    if (!currentUser) return [];

    const now = new Date();

    // Query active unexpired objects strictly 
    const q = query(
      collection(db, 'stories'),
      where('expiresAt', '>', now),
    );

    const snapshot = await getDocs(q);
    const groupedStories = {};
    let hasMyStory = false;

    // Bundle unique stories mapped neatly by single owner containers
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

    // Track array index boundaries for self identity to pin "Your Story" item first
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
      // If the current account has no active story items, return a clean empty entry placeholder shell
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
    // Fail gracefully back to structural UI view trees if fetching goes sideways
    throw new Error('Could not synchronize interactive story feed items.');
  }
};