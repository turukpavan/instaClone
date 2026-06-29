import Avatar from '../components/Avatar';
import HomeScreen from '../screens/HomeScreen';
import { View, StyleSheet } from 'react-native';
import React, { useEffect, useState } from 'react';
import SearchScreen from '../screens/SearchScreen';
import { fetchUser } from '../services/userService';
import { getAuth } from '@react-native-firebase/auth';
import ChatListScreen from '../screens/ChatListScreen';
import { House, Send, Search } from 'lucide-react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import ProfileScreen from '../screens/ProfileScreen';
const Tab = createBottomTabNavigator();

// ─── Extracted Helper Function ──────────────────────────────────────────────
const getTabBarIcon = (route, focused, user) => {
  const iconSize = 30;
  const focusedColor = '#000';
  const unFocusedColor = '#999';
  // ── Home ──
  if (route.name === 'Home') {
    return (
      <House size={iconSize} color={focused ? focusedColor : unFocusedColor} />
    );
  }

  // ── Search ──
  if (route.name === 'chat') {
    return (
      <Send
        size={iconSize}
        color={focused ? focusedColor : unFocusedColor}
        strokeWidth={focused ? 2.5 : 1.75}
      />
    );
  }

  // ── Chat ──
  if (route.name === 'Search') {
    return (
      <Search
        size={iconSize}
        color={focused ? focusedColor : unFocusedColor}
        strokeWidth={focused ? 2.5 : 1.75}
      />
    );
  }

  // ── Profile ──
  if (route.name === 'Profile') {
    return (
      <View style={[styles.profileThumb, focused && styles.profileThumbActive]}>
        <Avatar
          uri={user?.profilePicture}
          initials={user?.initial} //  Added optional chaining here to prevent null crashes
          color="#E0E0E0"
          size={25} // Scaled nicely to fit inside the 26px thumb container
        />
      </View>
    );
  }

  return null;
};

const TabNavigator = () => {
  const [userData, setUserData] = useState(null);

  useEffect(() => {
    const uid = getAuth().currentUser.uid;
    const initializeData = async () => {
      try {
        const uData = await fetchUser(uid);
        if (uData) setUserData(uData);
      } catch (error) {
        console.error('Initialization error in profile:', error);
      }
    };

    initializeData();
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#000000',
        tabBarInactiveTintColor: '#262626',
        //  Fixed argument syntax below (removed 'user=')
        tabBarIcon: ({ focused }) => getTabBarIcon(route, focused, userData),
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="chat" component={ChatListScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

export default TabNavigator;

// ─── Styles ──────────────────────────────────────────────────────────────────
const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    borderTopColor: '#DBDBDB',
    borderTopWidth: 0.5,
    height: 52,
    paddingBottom: 4,
    paddingTop: 6,
  },
  profileThumb: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 3,
    borderColor: '#bbbbbb',
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileThumbActive: {
    borderColor: '#000000',
  },
});
