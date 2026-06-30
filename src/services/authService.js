import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  updateProfile 
} from '@react-native-firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  serverTimestamp 
} from '@react-native-firebase/firestore';
import { setupFcm } from './notificationService';
import Toast from 'react-native-toast-message';

const auth = getAuth();
const db = getFirestore();


const getInitials = (name) => {
  if (!name) return '';
  const parts = name.trim().split(/\s+/);
  const firstInitial = parts[0]?.[0] || '';
  const lastInitial = parts.length > 1 ? parts[parts.length - 1]?.[0] : '';
  return (firstInitial + lastInitial).toUpperCase();
};


export const loginUser = async (email, password) => {
  const userCredential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password
  );
  
  await setupFcm(userCredential.user.uid,(remoteMessage)=>{
    Toast.show({
      type: 'info',
      text1: remoteMessage.notification?.title || 'New Message',
      text2: remoteMessage.notification?.body || 'Swipe to view',
    });
  });
  return userCredential.user;
};


export const registerUser = async ({ email, fullName, username, password }) => {
  const userCredential = await createUserWithEmailAndPassword(
    auth, 
    email.trim(), 
    password
  );
  
  const uid = userCredential.user.uid;

  await updateProfile(userCredential.user, { displayName: fullName });

  const userDocRef = doc(db, 'users', uid);
  await setDoc(userDocRef, {
    uid,
    fullName,
    username: username.toLowerCase().trim(),
    email: email.toLowerCase().trim(),
    profilePicture: '',
    bio: '',
    followers: [],
    following: [],
    postsCount: 0,
    initial: getInitials(fullName),
    createdAt: serverTimestamp(),
  });

  return userCredential.user;
};


export const getAuthErrorMessage = (errorCode) => {
  const messages = {
    'auth/user-not-found': 'No account found with this email.',
    'auth/wrong-password': 'Incorrect password.',
    'auth/invalid-email': 'Please enter a valid email.',
    'auth/too-many-requests': 'Too many attempts. Try again later.',
    
    'auth/email-already-in-use': 'This email is already registered.',
    'auth/weak-password': 'Password is too weak.',
  };
  
  return messages[errorCode] || 'An unexpected authentication error occurred.';
};