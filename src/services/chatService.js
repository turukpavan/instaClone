import { listenToUserChats, getUserProfile } from '../firebase/chat'

export const subscribeToEnrichedChats = (myUid, callback) => {
  return listenToUserChats(myUid, async (chatDocs) => {
    const chats = await Promise.all(
      chatDocs.map(async chat => {
        const otherUid = chat.participants.find(id => id !== myUid)
        const profile = await getUserProfile(otherUid)

        return {
          id: chat.id,
          userId: otherUid,
          username: profile?.username || 'Unknown',
          avatar: profile?.profilePicture || '',
          initial : profile?.initial,
          isOnline: profile?.isOnline || false,
          lastMessage: chat.lastMessage || '',
          unread: chat.unread || 0,
          time: chat.lastTime?.toDate?.()
            ?.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            }) || '',
        }
      })
    )

    callback(chats)
  })
}