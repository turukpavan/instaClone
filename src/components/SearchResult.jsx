import React, { memo } from 'react'; // 1. Import memo
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Avatar from './Avatar';

const SearchResult = ({ item, onPressMessage }) => {
  const targetUid = item.uid || item.docId;
  
  return (
    <TouchableOpacity
      style={styles.chatItem}
      activeOpacity={0.7}
      onPress={() => {
        onPressMessage({
          userId: targetUid,
          username: item.username,
          avatar: item.profilePicture || '',
          isOnline: item.isOnline || false,
        });
      }}
    >
      <View style={styles.avatarWrap}>
        {/* Pass an explicit size parameter down to keep avatar layout predictable */}
        <Avatar uri={item.profilePicture} initials={item.initial} size={50} />
      </View>

      <View style={styles.chatInfo}>
        <Text style={styles.chatUsername}>{item.username}</Text>
        <Text style={styles.lastMessage} numberOfLines={1}>
          {item.fullName || 'Tap to message'}
        </Text>
      </View>

      {/* Changed to a View so the whole row row acts as a single clean click target */}
      <View style={styles.msgBtnWrap}>
        <Text style={styles.msgBtnText}>Message</Text>
      </View>
    </TouchableOpacity>
  );
};

// 2. Export with memo validation to freeze layout renders unless search metrics alter
export default memo(SearchResult);

const styles = StyleSheet.create({
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#fff',
  },
  avatarWrap: { marginRight: 12 },
  chatInfo: { flex: 1 },
  chatUsername: { fontSize: 14, fontWeight: '600', color: '#262626', marginBottom: 3 },
  lastMessage: { fontSize: 13, color: '#8E8E8E' },
  msgBtnWrap: {
    backgroundColor: '#F2F2F2',
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 6,
  },
  msgBtnText: { color: '#000', fontSize: 13, fontWeight: '600' },
});