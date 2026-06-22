import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useState, useEffect } from 'react';
import { getAuth, onAuthStateChanged } from '@react-native-firebase/auth';
import TabNavigator from './TopTabNavigation'

import LoginScreen from '../screens/LoginScreen';
import SignupScreen from '../screens/SignupScreen';
import ChatRoomScreen from '../screens/ChatRoomScreen'
import CreatePostScreen from '../screens/CreatePostScreen'
import ShowStoriesScreen from '../screens/ShowStoriesScreen'
import ProfileScreen from '../screens/ProfileScreen'
const Stack = createNativeStackNavigator();

const AppNavigation = () => {
  const [user, setUser] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    const authInstance = getAuth()
    // Fixed: Using modular syntax directly on the auth instance
    const unsubscribe = onAuthStateChanged(authInstance,(u) => {
      setUser(u);
      if (initializing) setInitializing(false);
    });
    return unsubscribe; // cleanup on unmount
  }, [initializing]);

  if (initializing) return null; // or a splash screen

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {user ? (
          // User is logged in → show app
          <>
          <Stack.Screen name="Main" component={TabNavigator} />
          <Stack.Screen name="ChatRoom" component={ChatRoomScreen} />
          <Stack.Screen name="CreatePost" component={CreatePostScreen} />
          <Stack.Screen name="ShowStories" component={ShowStoriesScreen} />
          <Stack.Screen name="UserProfileScreen" component={ProfileScreen} />

          </>
        ) : (
          // Not logged in → show auth screens
          <>          
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Signup" component={SignupScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigation;