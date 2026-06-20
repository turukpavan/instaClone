import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
// Import your standalone Avatar component
import Avatar from './Avatar';
import { Grid3X3 } from 'lucide-react-native';
import { Menu } from 'lucide-react-native';
import { useNavigation, DrawerActions } from '@react-navigation/native';
export default function ProfileScreenHeader({ userData }) {
  const navigation = useNavigation();
  const openDrawer = () => navigation.dispatch(DrawerActions.openDrawer());
  return (
    <>
      {/* Top Header */}
      <View style={styles.topHeader}>
        <Text style={styles.username}>@ {userData?.username}</Text>
        <TouchableOpacity onPress={openDrawer}>
        <Menu size={30}/>
        </TouchableOpacity>
      </View>

      {/* Profile Section */}
      <View style={styles.profileSection}>
        <Avatar
          uri={userData?.profilePicture}
          initials={userData?.initial}
          color="#E0E0E0"
          size={90}
        />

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

      {/* Edit Profile Button */}
      <TouchableOpacity style={styles.editBtn} activeOpacity={0.7}>
        <Text style={styles.editText}>Edit Profile</Text>
      </TouchableOpacity>

      {/* Grid View Tab Identifier */}
      <View style={styles.tabs}>
        <Grid3X3 size={20}/>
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
  menu: {
    fontSize: 24,
  },
  profileSection: {
    flexDirection: 'row',
    paddingHorizontal: 15,
    alignItems: 'center',
    gap: 15,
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
  tabs: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 0.5,
    borderBottomWidth: 0.5,
    borderColor: '#ddd',
    paddingVertical: 10,
    marginTop: 15,
  },
  tabIcon: {
    fontSize: 20,
  },
});
