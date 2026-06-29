import sign from 'react-native-pure-jwt';
import serviceAccount from '../../assets/serviceAccount.json';

const PROJECT_ID = serviceAccount.project_id;
const CLIENT_EMAIL = serviceAccount.client_email;
const PRIVATE_KEY = serviceAccount.private_key;

// Cache the access token until it expires
let cachedToken = null;
let tokenExpiry = 0;

/**
 * Generate OAuth2 access token using service account credentials
 */
async function getAccessToken() {
  // Reuse cached token if still valid (with 60s buffer)
  if (cachedToken && Date.now() < tokenExpiry - 60000) {
    return cachedToken;
  }

  const now = Math.floor(Date.now() / 1000);
  const expiry = now + 3600; // 1 hour

  // Create signed JWT
  const jwt = await sign(
    {
      iss: CLIENT_EMAIL,
      scope: 'https://www.googleapis.com/auth/firebase.messaging',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: expiry,
    },
    PRIVATE_KEY,
    { alg: 'RS256' }
  );

  // Exchange JWT for access token
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `grant_type=urn:ietf:params:oauth:grant-type:jwt-bearer&assertion=${jwt}`,
  });

  const data = await response.json();

  if (!data.access_token) {
    throw new Error(`Failed to get access token: ${JSON.stringify(data)}`);
  }

  cachedToken = data.access_token;
  tokenExpiry = Date.now() + data.expires_in * 1000;

  return cachedToken;
}

/**
 * Send chat notification via FCM HTTP v1 API
 */
export async function sendChatNotification({
  receiverFcmToken,
  senderName,
  messageText,
  chatId,
  senderId,
}) {
  try {
    const accessToken = await getAccessToken();

    const url = `https://fcm.googleapis.com/v1/projects/${PROJECT_ID}/messages:send`;

    const payload = {
      message: {
        token: receiverFcmToken,
        notification: {
          title: senderName,
          body: messageText,
        },
        data: {
          chatId: String(chatId),
          senderId: String(senderId),
          type: 'chat_message',
        },
        android: {
          priority: 'high',
          notification: {
            sound: 'default',
            channel_id: 'chat_messages',
          },
        },
        apns: {
          payload: {
            aps: {
              sound: 'default',
              badge: 1,
            },
          },
        },
      },
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (response.ok) {
      console.log('✅ Notification sent:', result.name);
      return { success: true };
    } else {
      console.error('❌ FCM error:', result);
      return { success: false, error: result };
    }
  } catch (error) {
    console.error('❌ Exception sending notification:', error);
    return { success: false, error: error.message };
  }
}