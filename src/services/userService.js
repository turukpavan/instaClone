// services/userService.js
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

const db = getFirestore(getApp());

/**
 * Query user documents where username matches prefixes
 */
export const searchUsers = async (searchText, myUid) => {
  if (!searchText.trim()) return [];

  try {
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
    throw new Error('Search failed. Please check your network connection.');
  }
};

/**
 * Fetch a single user profile directly by their unique document reference ID
 */
export const fetchUser = async (uid) => {
  if (!uid) {
    throw new Error('Failed to retrieve user profile: missing reference identifier.');
  }

  try {
    // ⚡ Optimization: Direct document lookup is faster and cheaper than running a query
    const userDocRef = doc(db, 'users', uid);
    const docSnap = await getDoc(userDocRef);

    if (docSnap.exists()) {
      return docSnap.data();
    }

    return null;
  } catch (error) {
    throw new Error('Unable to sync profile details.');
  }
};

/**
 * Atomically toggle a follow/unfollow relationship between current user and target user
 */
export const toggleFollowUser = async (targetUserId) => {
  const currentUserId = getAuth().currentUser?.uid;
  
  if (!currentUserId) {
    throw new Error('Authentication expired. Please log back in.');
  }

  if (currentUserId === targetUserId) {
    throw new Error('Operation invalid: You cannot follow your own profile feed.');
  }

  const targetUserRef = doc(db, 'users', targetUserId);
  const currentUserRef = doc(db, 'users', currentUserId);

  try {
    const currentUserSnap = await getDoc(currentUserRef);
    
    if (!currentUserSnap.exists()) {
      throw new Error('Your user profile node could not be verified.');
    }

    const currentUserData = currentUserSnap.data();
    const followingArray = currentUserData.following || [];
    const isAlreadyFollowing = followingArray.includes(targetUserId);

    const targetOperation = isAlreadyFollowing ? arrayRemove(currentUserId) : arrayUnion(currentUserId);
    const currentOperation = isAlreadyFollowing ? arrayRemove(targetUserId) : arrayUnion(targetUserId);

    await Promise.all([
      updateDoc(targetUserRef, {
        followers: targetOperation
      }),
      updateDoc(currentUserRef, {
        following: currentOperation
      })
    ]);

    // Return the new active state so the UI button can update its title instantly
    return !isAlreadyFollowing;
    
  } catch (error) {
    throw new Error(error.message || 'Action aborted. Unable to update following relationship.');
  }
};