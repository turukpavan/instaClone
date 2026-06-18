import { getApp } from '@react-native-firebase/app'
import { getAuth } from '@react-native-firebase/auth'
import   firestore,
{
  collection,
  query,
  where,
  getDocs,
  limit,
  getFirestore,
} from '@react-native-firebase/firestore'

  const uid = getAuth().currentUser?.uid

export const searchUsers = async (searchText, myUid) => {
  if (!searchText.trim()) return []

  try {
    const db = getFirestore(getApp())

    const q = query(
      collection(db, 'users'),
      where('username', '>=', searchText.toLowerCase()),
      where('username', '<=', searchText.toLowerCase() + '\uf8ff'),
      limit(15)
    )

    const snap = await getDocs(q)

    return snap.docs
      .map(doc => ({
        docId: doc.id,
        ...doc.data(),
      }))
      .filter(user => user.uid !== myUid)
  } catch (error) {
    console.log('searchUsers error:', error.message)
    return []
  }
}

export const fetchUser = async () => {
  if (!uid) {
    console.error('fetchUser error: No UID provided');
    return null;
  }

  try {
    const doc = await firestore()
      .collection('users')
      .doc(uid)
      .get();

    if (doc.exists) {
      return doc.data();
    }
    
    return null;
  } catch (error) {
    console.error('Error fetching user:', error);
    return null;
  }
}