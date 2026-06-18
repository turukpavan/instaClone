import React, { useState, useRef, useEffect } from 'react'
import {
  Text,
  StyleSheet,
  FlatList,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { getAuth } from '@react-native-firebase/auth'
import { getChatId, sendMessage, listenToMessages } from '../firebase/chat'

// Modular Component Imports
import ChatRoomHeader from '../components/ChatRoomHeader'
import ChatRoomMessageBubble from '../components/ChatRoomMessageBubble'
import ChatRoomMessageInputBar from '../components/ChatRoomessageInputBar'

const ChatRoomScreen = ({ route, navigation }) => {
  const { username, avatar, isOnline, userId } = route.params || {}
  const myUid = getAuth().currentUser?.uid

  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const flatRef = useRef(null)

  const chatId = myUid && userId ? getChatId(myUid, userId) : null

  // Debug params
  useEffect(() => {
    console.log('ChatRoom params:', route.params)
    console.log('Chat ID:', chatId)
  }, [chatId, route])

  // Listen for messages
  useEffect(() => {
    if (!chatId) return

    const unsubscribe = listenToMessages(chatId, (msgs) => {
      setMessages(msgs)
      setTimeout(() => {
        flatRef.current?.scrollToEnd({ animated: true })
      }, 100)
    })

    return unsubscribe
  }, [chatId])

  // Guard clause against missing IDs
  if (!myUid || !userId) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={{ padding: 20 }}>Unable to open chat</Text>
      </SafeAreaView>
    )
  }

  const handleSend = async () => {
    if (!text.trim()) return

    const msg = text.trim()
    setText('')

    try {
      await sendMessage(chatId, myUid, msg, [myUid, userId])
    } catch (error) {
      console.log('Send message error:', error.message)
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ChatRoomHeader
          username={username}
          avatar={avatar}
          isOnline={isOnline}
          onBackPress={() => navigation.goBack()}
        />

        <FlatList
          ref={flatRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <ChatRoomMessageBubble item={item} myUid={myUid} />}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
        />

        <ChatRoomMessageInputBar text={text} setText={setText} onSend={handleSend} />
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