import React from 'react'
import { View, Text, StyleSheet } from 'react-native'

const ChatRoomMessageBubble = ({ item, myUid }) => {
  const isMe = item.senderId === myUid

  const formatTime = (timestamp) => {
    if (!timestamp) return ''
    const date = timestamp?.toDate ? timestamp.toDate() : new Date(timestamp)
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <View style={[styles.bubbleRow, isMe && styles.bubbleRowMe]}>
      <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleOther]}>
        <Text style={[styles.bubbleText, isMe && styles.bubbleTextMe]}>
          {item.text}
        </Text>
      </View>
      <Text style={[styles.bubbleTime, isMe && styles.bubbleTimeMe]}>
        {formatTime(item.time)}
      </Text>
    </View>
  )
}

export default ChatRoomMessageBubble

const styles = StyleSheet.create({
  bubbleRow: {
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  bubbleRowMe: {
    alignItems: 'flex-end',
  },
  bubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  bubbleOther: {
    backgroundColor: '#F2F2F2',
    borderBottomLeftRadius: 4,
  },
  bubbleMe: {
    backgroundColor: '#0095F6',
    borderBottomRightRadius: 4,
  },
  bubbleText: {
    fontSize: 15,
    color: '#262626',
  },
  bubbleTextMe: {
    color: '#fff',
  },
  bubbleTime: {
    fontSize: 10,
    color: '#8E8E8E',
    marginTop: 4,
  },
  bubbleTimeMe: {
    textAlign: 'right',
  },
})