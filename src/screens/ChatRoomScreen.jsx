import React, { useState, useRef, useEffect, useCallback } from 'react'
import {
  StyleSheet,
  FlatList,
  Text,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getAuth } from '@react-native-firebase/auth'
import firestore from '@react-native-firebase/firestore' // IMPORT FIRESTORE
import Toast from 'react-native-toast-message'
import { getChatId, sendMessage, listenToMessages } from '../firebase/chat'
import {sendChatNotification} from '../services/notificationSender'
import ChatRoomHeader from '../components/ChatRoomHeader'
import ChatRoomMessageBubble from '../components/ChatRoomMessageBubble'
import ChatRoomessageInputBar from '../components/ChatRoomessageInputBar'

const ChatRoomScreen = ({ route, navigation }) => {
  const { username, avatar, isOnline, userId } = route.params || {}
  const authInstance = getAuth()
  const myUid = authInstance.currentUser?.uid
  const myDisplayName = authInstance.currentUser?.displayName || 'Someone'

  const [messages, setMessages] = useState([])
  const flatRef = useRef(null)

  const chatId = myUid && userId ? getChatId(myUid, userId) : null

  useEffect(() => {
    if (!chatId) return

    const unsubscribe = listenToMessages(chatId, (msgs) => {
      setMessages(msgs)

      setTimeout(() => {
        flatRef.current?.scrollToEnd({ animated: true })
      }, 100)
    })

    return unsubscribe;
  }, [chatId])

  const handleSend = useCallback(async (textMessage) => {
    if (!textMessage.trim()) return

    try {
      // 1. Send the database message document
      await sendMessage(chatId, myUid, textMessage, [myUid, userId])

      // 2. Fetch target user's snapshot from Firestore to get their token
      const receiverSnapshot = await firestore()
        .collection('users')
        .doc(userId)
        .get()

      if (receiverSnapshot.exists) {
        const receiverData = receiverSnapshot.data()
        const receiverFcmToken = receiverData?.fcmToken

        // 3. Dispatch payload if an active token endpoint address exists
        if (receiverFcmToken) {
          await sendChatNotification({
            receiverFcmToken: receiverFcmToken,
            senderName: myDisplayName,
            messageText: textMessage,
            chatId: chatId,
            senderId: myUid,
          })
        }
      }
    } catch (error) {
      console.error(error)
      Toast.show({
        type: 'error',
        text1: 'Message Failed',
        text2: 'Could not deliver message. Please retry.',
      })
    }
  }, [chatId, myUid, userId, myDisplayName])

  const handleBack = useCallback(() => {
    navigation.goBack()
  }, [navigation])

  if (!myUid || !userId) {
    Toast.show({
      type: 'error',
      text1: 'Chat Error',
      text2: 'Missing user configuration parameters.',
    })
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.errorText}>Unable to open chat</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <ChatRoomHeader
          username={username}
          avatar={avatar}
          isOnline={isOnline}
          onBackPress={handleBack}
        />

        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(item) => item.id || Math.random().toString()}
          renderItem={({ item }) => <ChatRoomMessageBubble item={item} myUid={myUid} />}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
        />

        <ChatRoomessageInputBar onSend={handleSend} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export default ChatRoomScreen

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: '#fff',
  },
  keyboardContainer: {
    flex: 1,
  },
  messagesList: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexGrow: 1,
  },
  errorText: {
    padding: 20,
  },
})