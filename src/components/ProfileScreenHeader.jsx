import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Avatar from './Avatar';
import { ChevronLeft, Grid3X3, Menu, Plus } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import useImagePicker from '../hooks/useImagePicker';
import Toast from 'react-native-toast-message';

export default function ProfileScreenHeader({
  userData,
  myStory,
  isCurrentUser,
  isFollowing,
  onFollowToggle,
  onStorySelected,
  actionLoading = false,
  currentUserId,
  followersCount,
  followingCount,
  postsCount
}) {
  const navigation = useNavigation();
  
  // 🌟 LOCAL STATE FOR INSTANT UI RESPONSIVENESS
  const [localIsFollowing, setLocalIsFollowing] = useState(isFollowing);
  const [localLoading, setLocalLoading] = useState(false);

  // Sync with parent properties if they change from other parts of the app
  useEffect(() => {
    setLocalIsFollowing(isFollowing);
  }, [isFollowing]);

  const { pickFromGallery, pickFromCamera } = useImagePicker((uri) => {
    if (uri && onStorySelected) onStorySelected(uri);
  });

  // 📸 Helper function to display picture source options safely
  const showPickerOptions = () => {
    Alert.alert(
      'Select Option',
      'Choose where to upload your story image',
      [
        { text: 'Camera', onPress: pickFromCamera },
        { text: 'Gallery', onPress: pickFromGallery },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  // 🌟 Transactional click handler that wraps your parent service execution
  const handleFollowPress = async () => {
    if (typeof onFollowToggle !== 'function') return;
    
    // Optimistic Update: Instantly flip the button visual layout to eliminate perceived lag
    const originalState = localIsFollowing;
    setLocalIsFollowing(!originalState);
    setLocalLoading(true);

    try {
      // Execute parent pass-through function containing the Firebase service request & success toast
      await onFollowToggle();
    } catch (error) {
      // Rollback to original visual state if network request breaks
      setLocalIsFollowing(originalState);
      Toast.show({
        type: 'error',
        text1: 'Action failed',
        text2: 'Could not update follow status. Please try again.',
        position: 'top',
        visibilityTime: 2500,
      });
    } finally {
      setLocalLoading(false);
    }
  };

  // Determine active loading state (either parent state or local state)
  const isButtonLoading = actionLoading || localLoading;

  return (
    <>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft color="#000" />
        </TouchableOpacity>
        <Text style={styles.username}>@{userData?.username || 'user'}</Text>

        {isCurrentUser ? (
          <TouchableOpacity
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            activeOpacity={0.5}
            onPress={() => navigation.navigate('settingsScreen')}
          >
            <Menu size={30} color="#000" />
          </TouchableOpacity>
        ) : (
          <View style={{ width: 30 }} />
        )}
      </View>

      {/* Profile Section */}
      <View style={styles.profileSection}>
        <TouchableOpacity
          style={[styles.storyRing, !myStory?.hasStory && styles.storyRingYou]}
          onPress={() => {
            if (!myStory?.hasStory) {
             if(isCurrentUser) showPickerOptions();
            } else {
              navigation.navigate('ShowStories', {
                userId: myStory.userId,
                isOwner: myStory.userId === currentUserId,
              });
            }
          }}
        >
          <Avatar
            uri={myStory?.imageUrl || userData?.profilePicture}
            initials={userData?.initial}
            color="#E0E0E0"
            size={90}
          />

          {isCurrentUser && (
            <TouchableOpacity
              onPress={showPickerOptions}
              style={styles.addBtn}
            >
              <Plus size={15} color="#fff" />
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{postsCount}</Text>
            <Text style={styles.statLabel}>Posts</Text>
          </View>
          <View style={styles.statBox}>
            {/* 🌟 Adjust follower count display instantly alongside button state */}
            <Text style={styles.statNumber}>
              {localIsFollowing !== isFollowing 
                ? (localIsFollowing ? followersCount + 1 : Math.max(0, followersCount - 1))
                : followersCount}
            </Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{followingCount}</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>
      </View>

      {/* Bio */}
      <View style={styles.bioSection}>
        <Text style={styles.name}>{userData?.fullName}</Text>
        <Text style={styles.bio}>{userData?.bio}</Text>
      </View>

      {/* Main Action Button */}
      <TouchableOpacity
        disabled={isButtonLoading}
        style={isCurrentUser ? styles.editBtn : (localIsFollowing ? styles.unfollowButton : styles.followButton)}
        activeOpacity={0.7}
        onPress={isCurrentUser ? () => {} : handleFollowPress}
      >
        {isButtonLoading ? (
          <ActivityIndicator size="small" color={isCurrentUser || localIsFollowing ? '#000' : '#fff'} />
        ) : (
          <Text style={isCurrentUser ? styles.editText : (localIsFollowing ? styles.unfollowText : styles.followText)}>
            {isCurrentUser ? 'Edit Profile' : localIsFollowing ? 'Unfollow' : 'Follow'}
          </Text>
        )}
      </TouchableOpacity>

      {/* Tabs */}
      <View style={styles.tabs}>
        <Grid3X3 size={20} color="#000" />
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  topHeader: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, alignItems: 'center' },
  username: { fontSize: 18, fontWeight: '700' },
  profileSection: { flexDirection: 'row', paddingHorizontal: 15, alignItems: 'center', gap: 15 },
  storyRing: { width: 98, height: 98, borderRadius: 49, padding: 2, borderWidth: 2, borderColor: '#C13584', justifyContent: 'center', alignItems: 'center' },
  storyRingYou: { borderColor: '#DBDBDB' },
  addBtn: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#0095F6', width: 25, height: 25, borderRadius: 12.5, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5, borderColor: '#fff' },
  statsContainer: { flexDirection: 'row', flex: 1, justifyContent: 'space-around' },
  statBox: { alignItems: 'center' },
  statNumber: { fontSize: 18, fontWeight: '700' },
  statLabel: { color: '#666', fontSize: 13, marginTop: 2 },
  bioSection: { paddingHorizontal: 15, marginTop: 10 },
  name: { fontWeight: '700' },
  bio: { marginTop: 4, color: '#444' },
  editBtn: { marginHorizontal: 15, marginTop: 12, borderWidth: 1, borderColor: '#ddd', borderRadius: 6, alignItems: 'center', paddingVertical: 8 },
  followButton: { marginHorizontal: 15, marginTop: 12, borderRadius: 6, alignItems: 'center', paddingVertical: 8, backgroundColor: '#0095F6' },
  unfollowButton: { marginHorizontal: 15, marginTop: 12, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 6, alignItems: 'center', paddingVertical: 8, backgroundColor: '#F3F4F6' },
  editText: { fontWeight: '600' },
  followText: { color: '#fff', fontWeight: '600' },
  unfollowText: { color: '#000', fontWeight: '600' },
  tabs: { flexDirection: 'row', justifyContent: 'space-around', borderTopWidth: 0.5, borderBottomWidth: 0.5, borderColor: '#ddd', paddingVertical: 10, marginTop: 15 },
});