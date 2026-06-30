import React, { useCallback, useState } from 'react';
import { StyleSheet, Image, FlatList, Dimensions, ActivityIndicator, View, RefreshControl } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ProfileScreenHeader from '../components/ProfileScreenHeader';
import { useProfile } from '../hooks/useProfile'; 
import { toggleFollowUser } from '../services/userService';
import Toast from 'react-native-toast-message';
import { useAuth } from '../context/AuthContext';

const { width } = Dimensions.get('window');
const imageSize = width / 3;

export default function ProfileScreen({ route }) {
  const {user} = useAuth();
  const { uid: targetUid } = route.params || {};
  const currentUserId = user?.uid;
  
  const isCurrentUser = !targetUid || targetUid === currentUserId;
  const activeUid = isCurrentUser ? currentUserId : targetUid;

  // Pull clean state from hook layer (added refreshAllData)
  const { userData, setUserData, posts, myStory, loading, refreshAllData } = useProfile(activeUid, isCurrentUser);
  const [refreshing, setRefreshing] = useState(false);

  const isFollowing = userData?.followers?.includes(currentUserId) || false;

  // 🌟 REFRESH WORKFLOW HANDLER
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshAllData();
      Toast.show({
        type: 'success',
        text1: 'Profile Updated',
        text2: 'Latest posts and stats synchronized.',
        position: 'top',
        visibilityTime: 1500,
      });
    } catch (error) {
      console.error('Profile refresh sequence failed:', error);
      Toast.show({
        type: 'error',
        text1: 'Refresh Failed',
        text2: 'Could not sync the latest profile content.',
        position: 'top',
      });
    } finally {
      setRefreshing(false);
    }
  }, [refreshAllData]);

  // Dynamic state-aware follow toggle logic handler
  const handleToggle = useCallback(async () => {
    if (!targetUid || isCurrentUser) return;

    try {
      const isSuccess = await toggleFollowUser(targetUid);
      
      if (isSuccess) {
        if (typeof setUserData === 'function') {
          setUserData((prevData) => {
            if (!prevData) return prevData;
            const currentFollowers = prevData.followers || [];
            const isFollowingNow = currentFollowers.includes(currentUserId);

            return {
              ...prevData,
              followers: isFollowingNow
                ? currentFollowers.filter(id => id !== currentUserId) 
                : [...currentFollowers, currentUserId]                
            };
          });
        }
        
        Toast.show({
          type: 'success',
          text1: isFollowing ? 'Unfollowed' : 'Followed!',
          text2: isFollowing 
            ? `You un-followed @${userData?.username || 'user'}.` 
            : `You began following @${userData?.username || 'user'}.`,
          position: 'top',
          visibilityTime: 2000,
        });
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Action failed',
        text2: 'Could not update follow status. Please try again.',
        position: 'top',
        visibilityTime: 2500,
      });
    }
  }, [targetUid, isCurrentUser, currentUserId, setUserData, isFollowing, userData]);

  const followersCount = userData?.followers?.length || 0;
  const followingCount = userData?.following?.length || 0;
  const postsCount = userData?.postsCount || 0;

  const renderGridItem = useCallback(({ item }) => (
    <Image 
      source={{ uri: item.imageUrl }} 
      style={styles.postImage}
      accessibilityRole="image"
    />
  ), []);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#3897F0" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top', 'left', 'right']}>
      <FlatList
        data={posts}
        keyExtractor={item => item.id || item.postId}
        numColumns={3}
        renderItem={renderGridItem} 
        
        // 🌟 Attached the configured Pull-To-Refresh engine down here
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={handleRefresh}
            colors={['#3897F0']}
            tintColor="#3897F0"
          />
        }
        
        ListHeaderComponent={
          <ProfileScreenHeader 
            userData={userData} 
            myStory={myStory} 
            isCurrentUser={isCurrentUser} 
            isFollowing={isFollowing} 
            followersCount={followersCount}
            followingCount={followingCount}
            postsCount={postsCount}
            onFollowToggle={handleToggle} 
            currentUserId={currentUserId}
          />
        }
        
        showsVerticalScrollIndicator={false}
        initialNumToRender={12}
        maxToRenderPerBatch={12}
        windowSize={5}
        removeClippedSubviews={true}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  postImage: {
    width: imageSize,
    height: imageSize,
    borderWidth: 0.5,
    borderColor: '#fff',
  },
});