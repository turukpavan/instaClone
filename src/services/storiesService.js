import { getAuth } from "@react-native-firebase/auth";
import {
  collection,
  doc,
  getFirestore,
  increment,
  serverTimestamp,
  setDoc,
} from "@react-native-firebase/firestore";
import {uploadImageToCloudinary} from './cloudinaryService'

const db = getFirestore();
const auth = getAuth();

export const createStory = async (imageUri) => {
  const currentUser = auth.currentUser;

  if (!currentUser) {
    throw new Error("User must be logged in");
  }

  const uid = currentUser.uid;

  const storiesCollectionRef = collection(db, "stories");
  const newStoryDocRef = doc(storiesCollectionRef);
  const storyId = newStoryDocRef.id;

  try {
    const fileName = `${uid}_${storyId}`;
    const imageUrl = await uploadImageToCloudinary(imageUri, fileName);
    console.log("cloudinaryUrl =>",imageUrl);
    

    // 24 hours from now
   const expiresAt = new Date(
  Date.now() + 24 * 60 * 60 * 1000
);

    await setDoc(newStoryDocRef, {
      storyId,
      userId: uid,
      username: currentUser.displayName || "Anonymous",
      userAvatar: currentUser.profilePicture || "",
      initial : currentUser.initial || '?',
      imageUrl,
      likes: [],
      likesCount: 0,
      commentsCount: 0,
      createdAt: serverTimestamp(),
      expiresAt, // TTL field
    });

    await setDoc(
      doc(db, "users", uid),
      {
        storiesCount: increment(1),
      },
      { merge: true }
    );

    console.log("✅ Story created:", storyId);

    return { storyId, imageUrl };
  } catch (error) {
    console.error("❌ createStory failed:", error);
    throw error;
  }
};