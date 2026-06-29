import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import Avatar from './Avatar';
import { ChevronLeft, Grid3X3, Menu, Plus } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
import { getAuth } from '@react-native-firebase/auth';
import useImagePicker from '../hooks/useImagePicker';
import { createStory } from '../services/storiesService';
import Toast from 'react-native-toast-message';
import { toggleFollowUser } from '../services/userService';
export default function ProfileScreenHeader({
  userData,
  myStory,
  isCurrentUser,
}) {
  const currentUserId = getAuth().currentUser?.uid;
  
  // 1. Compute initial follow state directly from data arrays
  const isInitiallyFollowing = userData?.followers?.includes(currentUserId) || false;

  const [imageUri, setImageUri] = useState(null);
  const [follow, setFollow] = useState(isInitiallyFollowing);
  const [loading, setLoading] = useState(false);
  const navigation = useNavigation();
  const { showPickerOptions } = useImagePicker(setImageUri);

  // Keep follow state in sync if userData updates dynamically
  useEffect(() => {
    if (userData?.followers) {
      setFollow(userData.followers.includes(currentUserId));
    }
  }, [userData, currentUserId]);

  const handleFollow = async () => {
    setLoading(true);
    const isFollowingNow = await toggleFollowUser(userData?.uid);

    if (isFollowingNow !== null) {
      setFollow(isFollowingNow);
    }
    setLoading(false);
  };

  // Upload story when image selected
  useEffect(() => {
    if (!imageUri) return;

    const uploadStory = async () => {
      try {
        await createStory(imageUri);
        Toast.show({
          type: 'success',
          text1: 'Story uploaded',
          text2: 'Your story is now live 🚀',
        });
        setImageUri(null);
      } catch (error) {
        console.log('Upload error:', error);
        Toast.show({
          type: 'error',
          text1: 'Upload failed',
          text2: 'Something went wrong',
        });
      }
    };

    uploadStory();
  }, [imageUri]);

  return (
    <>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronLeft />
        </TouchableOpacity>
        <Text style={styles.username}>@ {userData?.username}</Text>

        {isCurrentUser ? (
          <TouchableOpacity
            hitSlop={{ top: 15, bottom: 15, left: 15, right: 15 }}
            activeOpacity={0.5}
            onPress={()=>navigation.navigate('settingsScreen')}
          >
            <Menu size={30} />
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
              showPickerOptions();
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
              onPress={() => showPickerOptions()}
              style={styles.addBtn}
            >
              <Plus size={15} color="#fff" />
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{userData?.postsCount || 0}</Text>
            <Text>Posts</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNumber}>
              {userData?.followers?.length || 0}
            </Text>
            <Text>Followers</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNumber}>
              {userData?.following?.length || 0}
            </Text>
            <Text>Following</Text>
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
        disabled={loading}
        style={isCurrentUser ? styles.editBtn : styles.followButton}
        activeOpacity={0.7}
        onPress={isCurrentUser ? () => navigation.navigate('EditProfileScreen') : handleFollow}
      >
        {/* Spinner nests inside the container to preserve button sizing */}
        {loading ? (
          <ActivityIndicator size="small" color={isCurrentUser ? '#000' : '#fff'} />
        ) : (
          <Text style={isCurrentUser ? styles.editText : styles.followText}>
            {isCurrentUser ? 'Edit Profile' : follow ? 'Unfollow' : 'Follow'}
          </Text>
        )}
      </TouchableOpacity>

      {/* Tabs */}
      <View style={styles.tabs}>
        <Grid3X3 size={20} />
      </View>
    </>
  );
}


const styles = StyleSheet.create({
  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
  },

  username: {
    fontSize: 18,
    fontWeight: '700',
  },

  profileSection: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    alignItems: 'center',
    gap: 15,
  },

  storyRing: {
    width: 98,
    height: 98,
    borderRadius: 49,
    padding: 2,
    borderWidth: 2,
    borderColor: '#C13584',
  },

  storyRingYou: {
    borderColor: '#DBDBDB',
  },

  addBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0095F6',
    width: 25,
    height: 25,
    borderRadius: 12.5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
  },

  statsContainer: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-around',
  },

  statBox: {
    alignItems: 'center',
  },

  statNumber: {
    fontSize: 18,
    fontWeight: '700',
  },

  bioSection: {
    paddingHorizontal: 15,
    marginTop: 10,
  },

  name: {
    fontWeight: '700',
  },

  bio: {
    marginTop: 4,
    color: '#444',
  },

  editBtn: {
    marginHorizontal: 15,
    marginTop: 12,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 6,
    alignItems: 'center',
    paddingVertical: 8,
  },
  followButton: {
    marginHorizontal: 15,
    marginTop: 12,
    borderRadius: 6,
    alignItems: 'center',
    paddingVertical: 8,
    backgroundColor: '#0095F6',
  },

  editText: {
    fontWeight: '600',
  },
  followText: {
    color: '#fff',
    fontWeight: '600',
  },

  tabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: '#ddd',
    paddingVertical: 10,
    marginTop: 15,
  },
});
