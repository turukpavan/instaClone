import React from 'react'
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs'
import { View, Image, StyleSheet } from 'react-native'
import Ionicons from 'react-native-vector-icons/Ionicons'

import HomeScreen from '../screens/HomeScreen'
import SearchScreen from '../screens/SearchScreen'
import ChatListScreen from '../screens/ChatListScreen'
import ReelsScreen from '../screens/ReelsScreen'
import ProfileScreen from '../screens/ProfileScreen'

const Tab = createBottomTabNavigator()

// ─── Extracted Helper Function (Safely tracks route, focused, and color) ───
const getTabBarIcon = (route, focused, color) => {
  const iconSize = 26

  // ── Home ──
  if (route.name === 'Home') {
    return (
      <Ionicons 
        name={focused ? 'home' : 'home-outline'} 
        size={iconSize} 
        color={color} 
      />
    )
  }

  // ── Search ──
  if (route.name === 'Search') {
    return (
      <Ionicons 
        name={focused ? 'search' : 'search-outline'} 
        size={iconSize} 
        color={color} 
      />
    )
  }

  // ── Add Post ──
  if (route.name === 'chat') {
    return (
      <Ionicons 
        name={focused ? 'paper-plane' : 'paper-plane-outline'} 
        size={28} 
        color={color} 
      />
    )
  }

  // ── Reels ──
  if (route.name === 'Reels') {
    return (
      <Ionicons 
        name={focused ? 'play' : 'play-outline'} 
        size={iconSize} 
        color={color} 
      />
    )
  }

  // ── Profile ──
  if (route.name === 'Profile') {
    return (
      <View style={[styles.profileThumb, focused && styles.profileThumbActive]}>
        <Image
          source={{ uri: 'https://i.pravatar.cc/150?img=1' }}
          style={styles.profileImg}
        />
      </View>
    )
  }

  return null
}

const TabNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: styles.tabBar,
        tabBarActiveTintColor: '#000000',
        tabBarInactiveTintColor: '#262626',
        // React Navigation passes { focused, color } here; we forward them to our helper
        tabBarIcon: ({ focused, color }) => getTabBarIcon(route, focused, color),
      })}
    >
      <Tab.Screen name="Home"    component={HomeScreen} />
      <Tab.Screen name="chat"     component={ChatListScreen} />
      <Tab.Screen name="Search"  component={SearchScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  )
}

export default TabNavigator

// ─── Styles ────────────────────────────────────────────────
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
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: 'transparent',
    padding: 1,
  },
  profileThumbActive: {
    borderColor: '#000000', 
  },
  profileImg: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
  },
})