import React, { useEffect, useState } from 'react';
import Icon from 'react-native-vector-icons/FontAwesome6';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fetchCurrentUserPosts } from '../services/postService';
import { fetchUser } from '../services/userService';

const { width } = Dimensions.get('window');
const imageSize = width / 3;

const ProfileScreen = () => {
  const [userData, setUserData] = useState(null);
  const [posts, setPosts] = useState(null);

  useEffect(() => {
    const initializeData = async () => {
      // 1. Fetch User Data
      const uData = await fetchUser();
      if (uData) {
        setUserData(uData);
      }

      // 2. Fetch User Posts
      const pData = await fetchCurrentUserPosts();
      if (pData) {
        setPosts(pData);
      }
    };

    initializeData();
  }, []); // Empty dependency array means this runs exactly once when the component mounts

  const HeaderComponent = () => (
    <>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <Text style={styles.username}>🔒 {userData?.username}</Text>
        <Text style={styles.menu}>☰</Text>
      </View>

      {/* Profile Section */}
      <View style={styles.profileSection}>
        {userData?.profilePicture ? (
          <Image
            source={{ uri: userData?.profilePicture }}
            style={styles.profileImage}
          />
        ) : (
          <View style={styles.profileImage}>
            <Icon name="user-large" size={65} />
          </View>
        )}

        <View style={styles.statsContainer}>
          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{userData?.postsCount}</Text>
            <Text>Posts</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{userData?.followers.length}</Text>
            <Text>Followers</Text>
          </View>

          <View style={styles.statBox}>
            <Text style={styles.statNumber}>{userData?.following.length}</Text>
            <Text>Following</Text>
          </View>
        </View>
      </View>

      {/* Bio */}
      <View style={styles.bioSection}>
        <Text style={styles.name}>{userData?.fullName}</Text>
        <Text style={styles.bio}>{userData?.bio}</Text>
      </View>

      {/* Edit Profile */}
      <TouchableOpacity style={styles.editBtn}>
        <Text style={styles.editText}>Edit Profile</Text>
      </TouchableOpacity>

      {/* Tabs */}
      <View style={styles.tabs}>
        <Text style={styles.tabIcon}>👤</Text>
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={posts}
        keyExtractor={item => item.id}
        numColumns={3}
        ListHeaderComponent={HeaderComponent}
        renderItem={({ item }) => (
          <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
        )}
        showsVerticalScrollIndicator={false}
      />
    </SafeAreaView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  topHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
  },

  username: {
    fontSize: 18,
    fontWeight: '700',
  },

  menu: {
    fontSize: 24,
  },

  profileSection: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    alignItems: 'center',
  },

  profileImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    borderWidth: 2,
    borderColor: '#00000028',
    alignItems: 'center',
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

  editText: {
    fontWeight: '600',
  },

  highlightList: {
    paddingVertical: 15,
    paddingHorizontal: 10,
  },

  highlightItem: {
    alignItems: 'center',
    marginRight: 15,
  },

  highlightImage: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
  },

  addHighlight: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    borderWidth: 1,
    borderColor: '#ccc',
    justifyContent: 'center',
    alignItems: 'center',
  },

  highlightText: {
    marginTop: 5,
    fontSize: 12,
  },

  tabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: '#ddd',
    paddingVertical: 10,
  },

  tabIcon: {
    fontSize: 20,
  },

  postImage: {
    width: imageSize,
    height: imageSize,
  },
});
