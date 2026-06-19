import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

// Defensive time formatter
const formatTime = timestamp => {
  if (!timestamp) return 'Sending...';

  try {
    const date =
      typeof timestamp.toDate === 'function'
        ? timestamp.toDate()
        : new Date(timestamp);

    if (isNaN(date.getTime())) return 'Sending...';

    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    return 'Sending...';
  }
};

const ChatRoomMessageBubble = ({ item, myUid }) => {
  const isMe = item.senderId === myUid;

  return (
    <View style={[styles.bubbleRow, isMe && styles.bubbleRowMe]}>
      <View
        style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleOther]}
      >
        <Text style={[styles.bubbleText, isMe && styles.bubbleTextMe]}>
          {item.text} 
        </Text>
      </View>

      <Text style={[styles.bubbleTime, isMe && styles.bubbleTimeMe]}>
        {item.time ? formatTime(item.time) : 'Sending...'}
      </Text>
    </View>
  );
};

// Memoize to prevent unnecessary list re-renders
export default React.memo(ChatRoomMessageBubble);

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
});
