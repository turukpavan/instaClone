import React, { useEffect, useState } from 'react';
import { StyleSheet, Image, FlatList, Dimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message'; // Import Toast utility

// Services and Clean Component Imports
import ProfileScreenHeader from '../components/ProfileScreenHeader';
import { fetchCurrentUserPosts } from '../services/postService';
import { fetchUser } from '../services/userService';

const { width } = Dimensions.get('window');
const imageSize = width / 3;

export default function ProfileScreen() {
  const [userData, setUserData] = useState(null);
  const [posts, setPosts] = useState([]);

  useEffect(() => {
    const initializeData = async () => {
      try {
        const uData = await fetchUser();
        if (uData) setUserData(uData);

        const pData = await fetchCurrentUserPosts();
        if (pData) setPosts(pData);
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Profile Error',
          text2: 'Failed to load profile data.',
        });
      }
    };

    initializeData();
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={item => item.id}
        numColumns={3}
        // Inject the standalone header component here
        ListHeaderComponent={<ProfileScreenHeader userData={userData} />}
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
  postImage: {
    width: imageSize,
    height: imageSize,
    borderWidth: 0.5,
    borderColor: '#fff', // Adds clean grid separations between images
  },
});