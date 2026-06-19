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
import Toast from 'react-native-toast-message' // Import Toast utility
import { getChatId, sendMessage, listenToMessages } from '../firebase/chat'

// Modular Custom Component Imports
import ChatRoomHeader from '../components/ChatRoomHeader'
import ChatRoomMessageBubble from '../components/ChatRoomMessageBubble'
import ChatRoomessageInputBar from '../components/ChatRoomessageInputBar'

const ChatRoomScreen = ({ route, navigation }) => {
  const { username, avatar, isOnline, userId } = route.params || {}
  const myUid = getAuth().currentUser?.uid

  const [messages, setMessages] = useState([])
  const flatRef = useRef(null)

  const chatId = myUid && userId ? getChatId(myUid, userId) : null

  // Listen for messages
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

  // Handle Send action
  const handleSend = useCallback(async (textMessage) => {
    try {
      await sendMessage(chatId, myUid, textMessage, [myUid, userId])
    } catch (error) {
      // Visual feedback if message dispatching crashes
      Toast.show({
        type: 'error',
        text1: 'Message Failed',
        text2: 'Could not deliver message. Please retry.',
      })
    }
  }, [chatId, myUid, userId])

  // Handle Back Nav action
  const handleBack = useCallback(() => {
    navigation.goBack()
  }, [navigation])

  // Top-Level enforcement hook safety
  if (!myUid || !userId) {
    Toast.show({
      type: 'error',
      text1: 'Chat Error',
      text2: 'Missing user configuration parameters.',
    })
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ padding: 20 }}>Unable to open chat</Text>
      </SafeAreaView>
    )
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {/* Dynamic Header Component */}
        <ChatRoomHeader
          username={username}
          avatar={avatar}
          isOnline={isOnline}
          onBackPress={handleBack}
        />

        {/* Messaging Container */}
        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(item) => item.id || Math.random().toString()}
          renderItem={({ item }) => <ChatRoomMessageBubble item={item} myUid={myUid} />}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
        />

        {/* Dynamic Text Input Component */}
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
  messagesList: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    flexGrow: 1,
  },
})