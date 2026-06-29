import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Avatar from './Avatar';
import { toggleFollowUser } from '../services/userService';
import { useNavigation } from '@react-navigation/native';
import { getAuth } from '@react-native-firebase/auth';

export default function SearchAccountRow({ item }) {
  const navigation = useNavigation();
  const currentUserId = getAuth().currentUser.uid
    const isInitiallyFollowing = item?.followers?.includes(currentUserId) || false;

 const [follow, setFollow] = useState(isInitiallyFollowing);
  const [loading, setLoading] = useState(false);
  const handleFollow = async () => {
    setLoading(true); // 2. Start spinner
    const isFollowingNow = await toggleFollowUser(item.uid);

    if (isFollowingNow !== null) {
      setFollow(isFollowingNow);
    }
    setLoading(false);
  };
  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('UserProfileScreen',{
        uid : item.uid
      })}
    >
      <Avatar uri={item.profilePicture} initials={item.initial} color={item.color} size={46} />
      <View style={styles.rowInfo}>
        <Text style={styles.rowName}>{item.username}</Text>
        <Text style={styles.rowMeta}>
          {item.fullName} · {item.followers.length}
        </Text>
      </View>
      <TouchableOpacity
        style={[styles.followBtn, loading && styles.disabledBtn]}
        activeOpacity={0.7}
        onPress={handleFollow}
        disabled={loading} // Prevent multiple clicks while loading
      >
        {loading ? (
          <ActivityIndicator size="small" color="#000" />
        ) : (
          <Text style={styles.followBtnText}>
            {follow ? 'Unfollow' : 'Follow'}
          </Text>
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F3F4F6',
  },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 14, fontWeight: '500', color: '#111827' },
  rowMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  followBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  followBtnText: { fontSize: 13, fontWeight: '500', color: '#111827' },
});
