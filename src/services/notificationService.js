import messaging from '@react-native-firebase/messaging';
import firestore from '@react-native-firebase/firestore';
import { PermissionsAndroid, Platform, Alert } from 'react-native';

export async function setupFcm(userId) {
  // 1. Request Permissions
  if (Platform.OS === 'ios') {
    await messaging().requestPermission();
  } else if (Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
  }

  // 2. Get + Save Token
  const token = await messaging().getToken();
  console.log(token);
  
  if (token) {
    await firestore()
      .collection('users')
      .doc(userId)
      .update({ fcmToken: token });
  }

  // 3. Monitor Token Refresh
  messaging().onTokenRefresh(async (newToken) => {
    await firestore()
      .collection('users')
      .doc(userId)
      .update({ fcmToken: newToken });
  });

  // 4. FOREGROUND MESSAGE LISTENER
  // This triggers when a user is actively inside the app.
  // Native OS banners don't pop up automatically here, so you show an Alert or custom UI.
  const unsubscribeForeground = messaging().onMessage(async (remoteMessage) => {
    console.log('✉️ Foreground Message Received:', remoteMessage);
    
    Alert.alert(
      remoteMessage.notification?.title || 'New Message',
      remoteMessage.notification?.body || ''
    );
  });

  return unsubscribeForeground;
}

// 5. BACKGROUND/QUIT STATE HANDLER
// This must be a top-level function. It runs in its own native thread 
// when the app is minimized or killed.
export function registerBackgroundMessageHandler() {
  messaging().setBackgroundMessageHandler(async (remoteMessage) => {
    console.log('🌙 Background/Quit Message Received:', remoteMessage);
    // Native OS handles showing the banner if 'notification' payload is present
  });
}