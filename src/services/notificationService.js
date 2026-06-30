import { 
  getMessaging, 
  getToken, 
  onTokenRefresh, 
  onMessage, 
  setBackgroundMessageHandler 
} from '@react-native-firebase/messaging';
import { getFirestore, doc, updateDoc } from '@react-native-firebase/firestore';
import { PermissionsAndroid, Platform } from 'react-native';

const db = getFirestore();
const messagingInstance = getMessaging();

/**
 * Sets up FCM permissions, token syncing, and forwards foreground messages.
 * @param {string} userId - The authenticated user ID.
 * @param {function} onMessageReceived - UI Callback function to handle incoming foreground messages.
 */
export async function setupFcm(userId, onMessageReceived) {
  // 1. Request Platform Permissions Safely
  if (Platform.OS === 'ios') {
    await messagingInstance.requestPermission();
  } else if (Platform.OS === 'android' && Platform.Version >= 33) {
    await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS
    );
  }

  try {
    // 2. Fetch and Sync Device Token
    const token = await getToken(messagingInstance);
    if (token) {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { fcmToken: token });
    }

    // 3. Monitor Live Token Rotations
    onTokenRefresh(messagingInstance, async (newToken) => {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, { fcmToken: newToken });
    });
  } catch (error) {
    throw new Error('Failed to register push notification tokens.');
  }

  // 4. FOREGROUND MESSAGE LISTENER
  // No UI elements here! We just pass the remoteMessage straight up to our UI callback.
  const unsubscribeForeground = onMessage(messagingInstance, async (remoteMessage) => {
    if (onMessageReceived) {
      onMessageReceived(remoteMessage);
    }
  });

  return unsubscribeForeground;
}

/**
 * 5. BACKGROUND/QUIT STATE HANDLER
 */
export function registerBackgroundMessageHandler() {
  setBackgroundMessageHandler(messagingInstance, async (remoteMessage) => {
    if (__DEV__) {
      console.log('🌙 Background/Quit Message processed cleanly:', remoteMessage.messageId);
    }
  });
}