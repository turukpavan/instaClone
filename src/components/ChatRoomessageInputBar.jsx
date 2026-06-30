import { memo, useState } from 'react';
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native';

const ChatRoomMessageInputBar = ({ onSend }) => {
  const [text, setText] = useState('');
  const handleSendPress = () => {
    if (!text.trim()) return;
    onSend(text.trim()); // Pass the clean text string up to the parent handler
    setText('');         // Clear the input field locally
  };


  return (
    <View style={styles.inputBar}>
      <TextInput
        style={styles.input}
        placeholder="Message..."
        placeholderTextColor="#999"
        value={text}
        onChangeText={setText}
        multiline
        maxLength={1000}
      />

      <TouchableOpacity onPress={handleSendPress}>
        <Text style={styles.sendBtnText}>Send</Text>
      </TouchableOpacity>
    </View>
  );
};

export default memo(ChatRoomMessageInputBar);

const styles = StyleSheet.create({
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 0.5,
    borderTopColor: '#DBDBDB',
    backgroundColor: '#fff',
  },
 input: {
    flex: 1,
    backgroundColor: '#F2F2F2',
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    marginRight: 8,
    color: '#000',
    maxHeight: 120, 
    paddingTop: 10, 
  },
  sendBtnText: {
    color: '#0095F6',
    fontWeight: '700',
    fontSize: 15,
  },
});