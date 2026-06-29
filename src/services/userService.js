import { getApp } from '@react-native-firebase/app';
import { getAuth } from '@react-native-firebase/auth';
import {
  collection,
  query,
  where,
  getDocs,
  limit,
  getFirestore,
  doc,
  updateDoc,
  arrayUnion,
  getDoc,
  arrayRemove,
} from '@react-native-firebase/firestore';

export const searchUsers = async (searchText, myUid) => {
  if (!searchText.trim()) return [];

  try {
    const db = getFirestore(getApp());

    const q = query(
      collection(db, 'users'),
      where('username', '>=', searchText.toLowerCase()),
      where('username', '<=', searchText.toLowerCase() + '\uf8ff'),
      limit(15),
    );

    const snap = await getDocs(q);

    return snap.docs
      .map(doc => ({
        docId: doc.id,
        ...doc.data(),
      }))
      .filter(user => user.uid !== myUid);
  } catch (error) {
    console.log('searchUsers error:', error.message);
    return [];
  }
};

export const fetchUser = async (uid) => {

  if (!uid) {
    console.error('fetchUser error: No UID found');
    return null;
  }

  try {
    const db = getFirestore(getApp());

    const q = query(
      collection(db, 'users'),
      where('uid', '==', uid),
      limit(1)
    );

    const snap = await getDocs(q);

    if (!snap.empty) {
      return snap.docs[0].data();
    }

    return null;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
};


export const toggleFollowUser = async (targetUserId) => {
    const currentUserId = getAuth().currentUser?.uid;
    
    if (!currentUserId) {
        console.error("No user is currently logged in.");
        return;
    }

    // Prevent users from following themselves
    if (currentUserId === targetUserId) {
        console.warn("You cannot follow/unfollow yourself.");
        return;
    }

    const db = getFirestore();
    const targetUserRef = doc(db, 'users', targetUserId);
    const currentUserRef = doc(db, 'users', currentUserId);

    try {
      // 1. Fetch the current user's document to inspect their 'following' array
      const currentUserSnap = await getDoc(currentUserRef);
      
      if (!currentUserSnap.exists()) {
        console.error("Current user document does not exist.");
        return;
      }

      const currentUserData = currentUserSnap.data();
      const followingArray = currentUserData.following || [];

      // 2. Determine if we are following or unfollowing
      const isAlreadyFollowing = followingArray.includes(targetUserId);

      // 3. Choose the appropriate operations
      const targetOperation = isAlreadyFollowing ? arrayRemove(currentUserId) : arrayUnion(currentUserId);
      const currentOperation = isAlreadyFollowing ? arrayRemove(targetUserId) : arrayUnion(targetUserId);

      // 4. Execute both updates simultaneously
      await Promise.all([
        updateDoc(targetUserRef, {
          followers: targetOperation
        }),
        updateDoc(currentUserRef, {
          following: currentOperation
        })
      ]);

      console.log(
        isAlreadyFollowing 
          ? "Successfully unfollowed user!" 
          : "Successfully followed user!"
      );
      return !isAlreadyFollowing
      
    } catch (error) {
      console.error("Error executing toggle follow action: ", error);
    }
}


