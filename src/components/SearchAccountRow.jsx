// components/SearchAccountRow.js
import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Avatar from './Avatar';
import { useNavigation } from '@react-navigation/native';

function SearchAccountRow({ 
  item, 
  onFollowToggle, 
  loadingRowId,
  currentUid
}) {
  const navigation = useNavigation();
  const isFollowing = item?.followers?.includes(currentUid) || false;
  
  // Cleanly derive loading state for this specific row item
  const isLoading = loadingRowId === item?.uid;

  return (
    <TouchableOpacity
      style={styles.row}
      activeOpacity={0.7}
      onPress={() => navigation.navigate('UserProfileScreen', { uid: item.uid })}
    >
      <Avatar 
        uri={item.profilePicture} 
        initials={item.initial} 
        color={item.color} 
        size={46} 
      />
      
      <View style={styles.rowInfo}>
        <Text style={styles.rowName}>{item.username}</Text>
        <Text style={styles.rowMeta}>
          {item.fullName} · {item?.followers?.length || 0} followers
        </Text>
      </View>

      <TouchableOpacity
        style={[
          styles.followBtn, 
          isFollowing ? styles.unfollowBtnStyle : styles.followBtnStyle,
          isLoading && styles.disabledBtn
        ]}
        activeOpacity={0.7}
        onPress={() => onFollowToggle(item.uid)}
        disabled={isLoading}
      >
        {isLoading ? (
          // 🌟 Dynamic indicator color matching button context layouts
          <ActivityIndicator size="small" color={isFollowing ? "#6B7280" : "#FFFFFF"} />
        ) : (
          <Text style={[styles.followBtnText, isFollowing && styles.unfollowBtnText]}>
            {isFollowing ? 'Following' : 'Follow'}
          </Text>
        )}
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

// 🌟 THE FIX: Custom equality function for React.memo
// This tells React EXACTLY when to force an instant visual update on screen
export default React.memo(SearchAccountRow, (prevProps, nextProps) => {
  const prevIsLoading = prevProps.loadingRowId === prevProps.item?.uid;
  const nextIsLoading = nextProps.loadingRowId === nextProps.item?.uid;
  
  const prevFollowerCount = prevProps.item?.followers?.length || 0;
  const nextFollowerCount = nextProps.item?.followers?.length || 0;

  return (
    prevIsLoading === nextIsLoading &&
    prevFollowerCount === nextFollowerCount &&
    prevProps.item?.uid === nextProps.item?.uid &&
    prevProps.item?.username === nextProps.item?.username
  );
});

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F3F4F6',
    backgroundColor: '#fff',
  },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 14, fontWeight: '500', color: '#111827' },
  rowMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  
  // Base button styles
  followBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    minWidth: 90, 
    alignItems: 'center',
    justifyContent: 'center',
  },
  
  // Premium Blue Accent for Active Follow Actions
  followBtnStyle: {
    backgroundColor: '#0095F6',
    borderWidth: 0,
  },
  
  // Neutral Light Borders for Active Unfollow/Following States
  unfollowBtnStyle: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  
  disabledBtn: {
    borderColor: '#E5E7EB',
    backgroundColor: '#F9FAFB',
  },
  
  // Text coloring modifiers
  followBtnText: { 
    fontSize: 13, 
    fontWeight: '600', 
    color: '#fff' 
  },
  unfollowBtnText: { 
    color: '#111827' 
  },
});