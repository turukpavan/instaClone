// src/components/ChatItem.jsx
import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import Avatar from './Avatar'

const ChatItem = ({ item, goToChat }) => {
  console.log("======",item);
  
  return (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() =>
        goToChat({
          userId: item.userId,
          username: item.username,
          avatar: item.avatar,
          isOnline: item.isOnline,
        })
      }
    >
      {/* Avatar */}
      <View style={styles.avatarWrap}>
        <View
          style={[
            styles.avatarRing,
            item.isStory && styles.avatarRingActive,
          ]}
        >
          <Avatar uri={item.profilePicture} initials={item.initial} />
        </View>

        {item.isOnline && <View style={styles.onlineDot} />}
      </View>

      {/* Chat info */}
      <View style={styles.chatInfo}>
        <Text
          style={[
            styles.chatUsername,
            item.unread > 0 && styles.chatUsernameBold,
          ]}
        >
          {item.username}
        </Text>

        <Text
          style={[
            styles.lastMessage,
            item.unread > 0 && styles.lastMessageBold,
          ]}
          numberOfLines={1}
        >
          {item.lastMessage || 'No messages yet'}
        </Text>
      </View>

      {/* Right side */}
      <View style={styles.chatRight}>
        <Text style={styles.timeText}>{item.time}</Text>

        {item.unread > 0 && (
          <View style={styles.unreadBadge}>
            <Text style={styles.unreadText}>{item.unread}</Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  )
}

export default ChatItem

const styles = StyleSheet.create({
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },

  avatarWrap: {
    position: 'relative',
    marginRight: 12,
  },

  avatarRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 2,
  },

  avatarRingActive: {
    borderColor: '#C13584',
  },

  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#00C851',
    borderWidth: 2,
    borderColor: '#fff',
  },

  chatInfo: {
    flex: 1,
  },

  chatUsername: {
    fontSize: 14,
    color: '#262626',
    marginBottom: 3,
  },

  chatUsernameBold: {
    fontWeight: '700',
  },

  lastMessage: {
    fontSize: 13,
    color: '#8E8E8E',
  },

  lastMessageBold: {
    color: '#262626',
    fontWeight: '600',
  },

  chatRight: {
    alignItems: 'flex-end',
  },

  timeText: {
    fontSize: 12,
    color: '#8E8E8E',
    marginBottom: 4,
  },

  unreadBadge: {
    backgroundColor: '#0095F6',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },

  unreadText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '700',
  },
})