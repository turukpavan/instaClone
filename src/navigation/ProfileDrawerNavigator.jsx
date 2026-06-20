// src/navigation/ProfileDrawerNavigator.jsx
import React from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import ProfileScreen from '../screens/ProfileScreen';
import ProfileDrawer from '../components/ProfileDrawer';

const Drawer = createDrawerNavigator();

const ProfileDrawerNavigator = () => {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <ProfileDrawer {...props} />}
      screenOptions={{
        headerShown: false,
        drawerPosition: 'right',         // ← opens from right like Instagram
        drawerType: 'slide',              // ← screen slides with drawer
        drawerStyle: {
          width: '75%',
          backgroundColor: '#fff',
        },
        overlayColor: 'rgba(0,0,0,0.4)',
        swipeEdgeWidth: 50,               // ← swipe from right edge too
      }}
    >
      <Drawer.Screen name="Profile" component={ProfileScreen} />
    </Drawer.Navigator>
  );
};

export default ProfileDrawerNavigator;