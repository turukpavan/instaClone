import React, { useEffect, useState, memo } from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { House, Send, Search } from 'lucide-react-native';

// Services & Components
import { fetchUser } from '../services/userService';
import Avatar from '../components/Avatar';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import ChatListScreen from '../screens/ChatListScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { useAuth } from '../context/AuthContext';

const Tab = createBottomTabNavigator();

const TabBarIcon = memo(({ routeName, focused, profilePicture, initial }) => {
  const iconSize = 28;
  const focusedColor = '#000';
  const unFocusedColor = '#999';

  switch (routeName) {
    case 'Home':
      return <House size={iconSize} color={focused ? focusedColor : unFocusedColor} />;
    
    case 'chat':
      return (
        <Send
          size={iconSize}
          color={focused ? focusedColor : unFocusedColor}
          strokeWidth={focused ? 2.5 : 1.75}
        />
      );
    
    case 'Search':
      return (
        <Search
          size={iconSize}
          color={focused ? focusedColor : unFocusedColor}
          strokeWidth={focused ? 2.5 : 1.75}
        />
      );
    
    case 'Profile':
      return (
        <View style={[styles.profileThumb, focused && styles.profileThumbActive]}>
          <Avatar
            uri={profilePicture}
            initials={initial}
            color="#E0E0E0"
            size={24} 
          />
        </View>
      );
    
    default:
      return null;
  }
});

const TabNavigator = () => {
  // NOTE: For true SoC, this state should ideally come from a global AuthContext/Zustand store!
  const [userData, setUserData] = useState(null);
    const { user } = useAuth();
  

  useEffect(() => {
    const uid = user.uid;
    if (!uid) return;

    const initializeData = async () => {
      try {
        const uData = await fetchUser(uid);
        if (uData) setUserData(uData);
      } catch (error) {
        console.error('Initialization error in profile navigation:', error);
      }
    };

    initializeData();
  }, [user]);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        // ✅ FIX 2: We pass a stable function component layout declaration here.
        // React Navigation can now track and cache this component reference layout cleanly.
        tabBarIcon: ({ focused }) => (
          <TabBarIcon 
            routeName={route.name} 
            focused={focused} 
            profilePicture={userData?.profilePicture}
            initial={userData?.initial}
          />
        ),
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
    height: 54,
    paddingBottom: 4,
    paddingTop: 6,
  },
  profileThumb: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1.5, // Reduced border size so it feels premium and aligned like Instagram
    borderColor: '#E0E0E0',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  profileThumbActive: {
    borderColor: '#000000',
  },
});