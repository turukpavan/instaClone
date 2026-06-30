import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  FlatList,
  Text,
  StatusBar,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAuth } from '@react-native-firebase/auth';
import Toast from 'react-native-toast-message';
import { getChatId, listenToMessages, sendChatMessageWithNotification } from '../firebase/chat';
import ChatRoomHeader from '../components/ChatRoomHeader';
import ChatRoomMessageBubble from '../components/ChatRoomMessageBubble';
import ChatRoomessageInputBar from '../components/ChatRoomessageInputBar';

const ChatRoomScreen = ({ route, navigation }) => {
  const { username, avatar, isOnline, userId } = route.params || {};
  const authInstance = getAuth();
  const myUid = authInstance.currentUser?.uid;
  const myDisplayName = authInstance.currentUser?.displayName || 'Someone';

  const [messages, setMessages] = useState([]);
  const flatRef = useRef(null);

  const chatId = myUid && userId ? getChatId(myUid, userId) : null;

  // Real-time listener channel hook
  useEffect(() => {
    if (!chatId) return;

    const unsubscribe = listenToMessages(chatId, (msgs) => {
      setMessages(msgs);
    });

    return unsubscribe;
  }, [chatId]);

  // Clean callback linked with the memoized child bar
  const handleSend = useCallback(async (textMessage) => {
    try {
      await sendChatMessageWithNotification({
        chatId,
        senderId: myUid,
        senderName: myDisplayName,
        receiverId: userId,
        textMessage,
        participantIds: [myUid, userId]
      });
    } catch (error) {
      console.error(error);
      Toast.show({
        type: 'error',
        text1: 'Message Failed',
        text2: 'Could not deliver message. Please retry.',
      });
    }
  }, [chatId, myUid, userId, myDisplayName]);

  const handleBack = useCallback(() => {
    navigation.goBack();
  }, [navigation]);

  // ✅ FIX 1: Extracted stable item renderer callback 
  // This locks down the function reference and enables optimal cell recycling!
  const renderMessageBubble = useCallback(({ item }) => (
    <ChatRoomMessageBubble item={item} myUid={myUid} />
  ), [myUid]); // Only recreates if the logged-in user context itself alters

  if (!myUid || !userId) {
    return (
      <SafeAreaView style={styles.safe}>
        <Text style={styles.errorText}>Unable to open chat</Text>
      </SafeAreaView>
    );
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
          keyExtractor={(item) => item.id}
          renderItem={renderMessageBubble} // ✅ FIX 2: Swapped out inline arrow generation
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => flatRef.current?.scrollToEnd({ animated: true })}
          
          // Production FlatList fine-tuning parameters to save client memory
          initialNumToRender={15}
          maxToRenderPerBatch={10}
          windowSize={5}
        />

        <ChatRoomessageInputBar onSend={handleSend} />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatRoomScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  keyboardContainer: { flex: 1 },
  messagesList: { paddingHorizontal: 14, paddingVertical: 12, flexGrow: 1 },
  errorText: { padding: 20, fontSize: 15, color: '#EF4444', textAlign: 'center' },
});