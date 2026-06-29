const functions = require('firebase-functions');
const admin = require('firebase-admin');
admin.initializeApp();

exports.sendChatNotification = functions.firestore
  .document('chats/{chatId}/messages/{messageId}')
  .onCreate(async (snap, context) => {
    const message = snap.data();
    const { senderId, receiverId, text } = message;

    // Get receiver FCM token
    const receiverDoc = await admin.firestore()
      .collection('users')
      .doc(receiverId)
      .get();
    const fcmToken = receiverDoc.data()?.fcmToken;
    if (!fcmToken) return;

    // Get sender name
    const senderDoc = await admin.firestore()
      .collection('users')
      .doc(senderId)
      .get();
    const senderName = senderDoc.data()?.username;

    // Send notification
    await admin.messaging().send({
      token: fcmToken,
      notification: {
        title: senderName,
        body: text,
      },
      data: {
        chatId: context.params.chatId,
        senderId,
      },
    });
  });