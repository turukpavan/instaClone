import React from 'react'
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native'
import Avatar from './Avatar'

const SearchResult = ({ item, onPressMessage }) => {
  const targetUid = item.uid || item.docId

  return (
    <TouchableOpacity
      style={styles.chatItem}
      onPress={() => {
        onPressMessage({
          userId:   targetUid,
          username: item.username,
          avatar:   item.profilePicture || '',
          isOnline: item.isOnline       || false,
        })
      }}
    >
      <View style={styles.avatarWrap}>
        <View style={styles.avatarRing}>
          <Avatar uri={item.profilePicture} name={item.username} />
        </View>
      </View>

      <View style={styles.chatInfo}>
        <Text style={styles.chatUsername}>{item.username}</Text>
        <Text style={styles.lastMessage}>{item.fullName || 'Tap to message'}</Text>
      </View>

      <View style={styles.msgBtnWrap}>
        <Text style={styles.msgBtnText}>Message</Text>
      </View>
    </TouchableOpacity>
  )
}

export default SearchResult

const styles = StyleSheet.create({
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  avatarWrap: { position: 'relative', marginRight: 12 },
  avatarRing: {
    width: 58, height: 58, borderRadius: 29,
    borderWidth: 2, borderColor: 'transparent', padding: 2,
    alignItems: 'center', justifyContent: 'center',
  },
  chatInfo:     { flex: 1 },
  chatUsername: { fontSize: 14, color: '#262626', marginBottom: 3 },
  lastMessage:  { fontSize: 13, color: '#8E8E8E' },
  msgBtnWrap: {
    backgroundColor: '#EFF6FF',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#0095F6',
  },
  msgBtnText: { color: '#0095F6', fontSize: 13, fontWeight: '600' },
})