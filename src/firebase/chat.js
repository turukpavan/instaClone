import firestore, {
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
} from '@react-native-firebase/firestore'

const db = firestore()

// ─── Chat ID ───────────────────────────────────────────────
export const getChatId = (uid1, uid2) => [uid1, uid2].sort().join('_')

// ─── Listen to User's Chat List ───────────────────────────
export const listenToUserChats = (myUid, callback) => {
  if (!myUid) return () => {}

  const q = query(
    collection(db, 'chats'),
    where('participants', 'array-contains', myUid),
    orderBy('lastTime', 'desc')
  )

  return onSnapshot(
    q,
    (snapshot) => {
      // null / empty guard
      if (!snapshot || snapshot.empty) {
        callback([])
        return
      }
      const chats = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
      callback(chats)
    },
    (error) => {
      console.warn('listenToUserChats error:', error.message)
      callback([])
    }
  )
}

// ─── Get User Profile ──────────────────────────────────────
export const getUserProfile = async (uid) => {
  if (!uid) return null
  try {
    const snap = await getDoc(doc(db, 'users', uid))
    return snap.exists() ? snap.data() : null
  } catch (e) {
    console.warn('getUserProfile error:', e.message)
    return null
  }
}

// ─── Send a Text Message ───────────────────────────────────
export const sendMessage = async (
  chatId,
  senderId,
  text,
  participants,
  replyTo = null
) => {
  if (!chatId || !senderId || !text) return

  const chatRef = doc(db, 'chats', chatId)
  const msgsRef = collection(db, 'chats', chatId, 'messages')

  // Create/update chat FIRST
  await setDoc(
    chatRef,
    {
      participants,
      lastMessage: text,
      lastTime: serverTimestamp(),
      lastSenderId: senderId,
    },
    { merge: true }
  )

  // Then add message
  await addDoc(msgsRef, {
    senderId,
    text,
    time: serverTimestamp(),
    type: 'text',
    delivered: true,
    seen: false,
    replyTo: replyTo ?? null,
  })
}

// ─── Listen to Messages in a Chat ─────────────────────────
export const listenToMessages = (chatId, callback) => {
  if (!chatId) return () => {}

  const q = query(
    collection(db, 'chats', chatId, 'messages'),
    orderBy('time', 'asc')
  )

  return onSnapshot(
    q,
    (snapshot) => {
      if (!snapshot || snapshot.empty) {
        callback([])
        return
      }
      const msgs = snapshot.docs.map(d => ({ id: d.id, ...d.data() }))
      callback(msgs)
    },
    (error) => {
      console.warn('listenToMessages error:', error.message)
      callback([])
    }
  )
}

// ─── Typing Indicator ──────────────────────────────────────
export const setTyping = (chatId, uid, isTyping) => {
  if (!chatId || !uid) return
  return setDoc(doc(db, 'chats', chatId, 'typing', uid), { isTyping })
}

export const listenToTyping = (chatId, otherUid, callback) => {
  if (!chatId || !otherUid) return () => {}

  return onSnapshot(
    doc(db, 'chats', chatId, 'typing', otherUid),
    (snap) => {
      callback(snap?.data()?.isTyping || false)
    },
    (error) => {
      console.warn('listenToTyping error:', error.message)
      callback(false)
    }
  )
}

// ─── Mark Messages as Seen ────────────────────────────────
export const markMessagesAsSeen = async (chatId, myUid) => {
  if (!chatId || !myUid) return

  try {
    const q = query(
      collection(db, 'chats', chatId, 'messages'),
      where('senderId', '!=', myUid),
      where('seen', '==', false)
    )
    const snap = await getDocs(q)
    if (snap.empty) return
    return Promise.all(snap.docs.map(d => updateDoc(d.ref, { seen: true })))
  } catch (e) {
    console.warn('markMessagesAsSeen error:', e.message)
  }
}