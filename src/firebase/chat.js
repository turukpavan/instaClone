import {
  collection,
  doc,
  query,
  where,
  orderBy,
  onSnapshot,
  getDoc,
  getDocs,
  setDoc,
  addDoc,
  updateDoc,
  serverTimestamp,
  getFirestore,
} from '@react-native-firebase/firestore';
import Toast from 'react-native-toast-message';
import { sendChatNotification } from '../services/notificationSender'; // Import notification sender
import { getApp } from '@react-native-firebase/app';

const db = getFirestore(getApp())

// ─── Chat ID ───────────────────────────────────────────────
export const getChatId = (uid1, uid2) => [uid1, uid2].sort().join('_');

// ─── Listen to User's Chat List ───────────────────────────
export const listenToUserChats = (myUid, callback) => {
  if (!myUid) return () => {};

  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', myUid),
    orderBy('lastTime', 'desc')
  )

  return onSnapshot(
    q,
    (snapshot) => {
      if (!snapshot || snapshot.empty) {
        callback([]);
        return;
      }
      const chats = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      callback(chats);
    },
    (error) => {
      Toast.show({
        type: 'error',
        text1: 'Chat List Error',
        text2: 'Could not sync chats. Check your internet connection.',
        position: 'top',
      });
      console.warn('listenToUserChats error:', error.message);
      callback([]);
    }
  );
};

// ─── Get User Profile ──────────────────────────────────────
export const getUserProfile = async (uid) => {
  if (!uid) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? snap.data() : null;
  } catch (e) {
    Toast.show({
      type: 'error',
      text1: 'Profile Error',
      text2: 'Failed to load user information.',
    });
    console.warn('getUserProfile error:', e.message);
    return null;
  }
};

// ─── Send a Text Message (Raw Database Entry) ──────────────
export const sendMessage = async (
  chatId,
  senderId,
  text,
  participants,
  replyTo = null
) => {
  if (!chatId || !senderId || !text) return;

  const chatRef = doc(db, 'chats', chatId);
  const msgsRef = collection(db, 'chats', chatId, 'messages');

  // Create/update chat document snapshot info
  await setDoc(
    chatRef,
    {
      participants,
      lastMessage: text,
      lastTime: serverTimestamp(),
      lastSenderId: senderId,
    },
    { merge: true }
  );

  // Add sub-collection message item
  await addDoc(msgsRef, {
    senderId,
    text,
    time: serverTimestamp(),
    type: 'text',
    delivered: true,
    seen: false,
    replyTo: replyTo ?? null,
  });
};

// ─── Send Message & Dispatch Push Notification ─────────────
// ✅ NEW ORCHESTRATION LAYER: Decouples UI screens from business/network transactions
export const sendChatMessageWithNotification = async ({
  chatId,
  senderId,
  senderName,
  receiverId,
  textMessage,
  participantIds,
  replyTo = null,
}) => {
  if (!chatId || !senderId || !textMessage) return;

  // 1. Write the transactional updates to Firestore first
  await sendMessage(chatId, senderId, textMessage, participantIds, replyTo);

  try {
    // 2. Safely look up the target device's FCM credentials 
    const receiverSnap = await getDoc(doc(db, 'users', receiverId));
    
    if (receiverSnap.exists()) {
      const receiverData = receiverSnap.data();
      const receiverFcmToken = receiverData?.fcmToken;

      // 3. Fire-and-forget payload over network channel if token is present
      if (receiverFcmToken) {
        await sendChatNotification({
          receiverFcmToken,
          senderName,
          messageText: textMessage,
          chatId,
          senderId,
        });
      }
    }
  } catch (notificationError) {
    // We catch notification issues independently so that if push notifications fail,
    // it doesn't break the actual text message submission experience for the user.
    console.warn('Push dispatch background warning:', notificationError.message);
  }
};

// ─── Listen to Messages in a Chat ─────────────────────────
export const listenToMessages = (chatId, callback) => {
  if (!chatId) return () => {};

  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('time', 'asc')
  );

  return onSnapshot(
    q,
    (snapshot) => {
      if (!snapshot || snapshot.empty) {
        callback([]);
        return;
      }
      const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
      callback(msgs);
    },
    (error) => {
      Toast.show({
        type: 'error',
        text1: 'Connection Error',
        text2: 'Conversation history sync lost.',
      });
      console.warn('listenToMessages error:', error.message);
      callback([]);
    }
  );
};

// ─── Typing Indicator ──────────────────────────────────────
export const setTyping = async (chatId, uid, isTyping) => {
  if (!chatId || !uid) return;
  try {
    await setDoc(doc(db, 'chats', chatId, 'typing', uid), { isTyping });
  } catch (e) {
    console.warn('setTyping error:', e.message);
  }
};

export const listenToTyping = (chatId, otherUid, callback) => {
  if (!chatId || !otherUid) return () => {};

  return onSnapshot(
    doc(db, 'chats', chatId, 'typing', otherUid),
    (snap) => {
      callback(snap?.data()?.isTyping || false);
    },
    (error) => {
      console.warn('listenToTyping error:', error.message);
      callback(false);
    }
  );
};

// ─── Mark Messages as Seen ────────────────────────────────
export const markMessagesAsSeen = async (chatId, myUid) => {
  if (!chatId || !myUid) return;

  try {
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      where('senderId', '!=', myUid),
      where('seen', '==', false)
    );
    const snap = await getDocs(q);
    if (snap.empty) return;
    return Promise.all(snap.docs.map(d => updateDoc(d.ref, { seen: true })));
  } catch (e) {
    console.warn('markMessagesAsSeen error:', e.message);
  }
};