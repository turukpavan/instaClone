import { KJUR } from 'jsrsasign';
import serviceAccount from '../assets/serviceAccount.json.json';

const PROJECT_ID = serviceAccount.project_id;
const CLIENT_EMAIL = serviceAccount.client_email;
const PRIVATE_KEY = serviceAccount.private_key;

let cachedToken = null;
let tokenExpiry = 0;

async function getAccessToken() {
  if (cachedToken && Date.now() < tokenExpiry - 60000) {
    return cachedToken;
  }

  const now = Math.floor(Date.now() / 1000);
  const expiry = now + 3600;

  const header = { alg: 'RS256', typ: 'JWT' };
  const payload = {
    iss: CLIENT_EMAIL,
    scope: 'https://www.googleapis.com/auth/firebase.messaging',
    aud: 'https://oauth2.googleapis.com/token',
    iat: now,
    exp: expiry,
  };

  // Generate signed JWT purely in JavaScript using RS256
  const jwt = KJUR.jws.JWS.sign(
    'RS256', 
    JSON.stringify(header), 
    JSON.stringify(payload), 
    PRIVATE_KEY
  );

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