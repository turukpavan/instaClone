import React, { useEffect, useState } from 'react';
import { StyleSheet, Image, FlatList, Dimensions, ActivityIndicator, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';

import ProfileScreenHeader from '../components/ProfileScreenHeader';
import { fetchCurrentUserPosts } from '../services/postService'; // Assuming you might have/need a fetchUserPosts(uid) method
import { fetchUser } from '../services/userService';
import { fetchStories } from '../services/storiesService';
import { getAuth } from '@react-native-firebase/auth';

const { width } = Dimensions.get('window');
const imageSize = width / 3;

export default function ProfileScreen({ route }) {
  // 2. Destructure the passed uid from navigation params
  const { uid: targetUid } = route.params || {};
  
    const currentUserId = getAuth().currentUser?.uid;
  
  // 3. Determine if this profile belongs to the logged-in user
  const isCurrentUser = !targetUid || targetUid === currentUserId;
  const activeUid = isCurrentUser ? currentUserId : targetUid;

  const [userData, setUserData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [myStory, setMyStory] = useState(null);
  const [loading, setLoading] = useState(true);

useEffect(() => {
  const initializeData = async () => {
    try {
      setLoading(true);

      const uData = await fetchUser(activeUid);
      if (uData) setUserData(uData);

      const pData = await fetchCurrentUserPosts(activeUid);
      if (pData) setPosts(pData);

      // Fetch all stories from your service
      const allStories = await fetchStories();

      if (isCurrentUser) {
        // IF IT'S ME: The first story is always the current user
        if (allStories?.length > 0 && allStories[0]?.isYou) {
          setMyStory(allStories[0]);
        }
      } else {
        // IF IT'S SOMEONE ELSE: Search the array to see if this specific user has an active story
        const theirStory = allStories.find(story => story.userId === activeUid);
        
        if (theirStory) {
          // Found their story! Set it to state
          setMyStory(theirStory);
        } else {
          // They don't have any active stories right now
          setMyStory(null);
        }
      }

    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Profile Error',
        text2: 'Failed to load profile data.',
      });
    } finally {
      setLoading(false);
    }
  };

  if (activeUid) {
    initializeData();
  }
}, [activeUid, isCurrentUser]);

  if (loading) {
    return (
      <View style={[styles.container, styles.centered]}>
        <ActivityIndicator size="large" color="#000" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={item => item.id}
        numColumns={3}
        ListHeaderComponent={
          // 5. Pass isCurrentUser down into your header component
          <ProfileScreenHeader 
            userData={userData} 
            myStory={myStory} 
            isCurrentUser={isCurrentUser} 
          />
        }
        renderItem={({ item }) => (
          <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
        )}
        showsVerticalScrollIndicator={false}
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