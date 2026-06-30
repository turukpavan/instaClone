import { ChevronLeft } from 'lucide-react-native';
import { memo } from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

const ChatRoomHeader = ({ username, avatar, isOnline, onBackPress }) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity style={styles.headerLeft} onPress={onBackPress}>
        <Text style={styles.backIcon}>
          <ChevronLeft />
        </Text>
      </TouchableOpacity>

      <View style={styles.headerAvatarWrap}>
        {avatar ? (
          <Image source={{ uri: avatar }} style={styles.headerAvatar} />
        ) : (
          <View style={styles.headerAvatarPlaceholder}>
            <Text style={styles.avatarText}>
              {username?.[0]?.toUpperCase() || '?'}
            </Text>
          </View>
        )}
        {isOnline && <View style={styles.onlineDot} />}
      </View>

      <View>
        <Text style={styles.headerUsername}>{username}</Text>
        <Text style={styles.headerStatus}>
          {isOnline ? 'Active now' : 'Offline'}
        </Text>
      </View>
    </View>
  );
};

export default memo(ChatRoomHeader);

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#DBDBDB',
    backgroundColor: '#fff',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backIcon: {
    fontSize: 32,
    marginRight: 8,
    color: '#000',
  },
  headerAvatarWrap: {
    position: 'relative',
    marginRight: 10,
  },
  headerAvatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
  },
  headerAvatarPlaceholder: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontWeight: '700',
    color: '#555',
  },
  onlineDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#00C851',
    borderWidth: 2,
    borderColor: '#fff',
  },
  headerUsername: {
    fontWeight: '700',
    fontSize: 15,
    color: '#000',
  },
  headerStatus: {
    fontSize: 12,
    color: '#8E8E8E',
  },
});
