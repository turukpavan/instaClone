import React from 'react'
import { View, TextInput, TouchableOpacity, Text, StyleSheet } from 'react-native'

const ChatRoomMessageInputBar = ({ text, setText, onSend }) => {
  return (
    <View style={styles.inputBar}>
      <TextInput
        style={styles.input}
        placeholder="Message..."
        placeholderTextColor="#999"
        value={text}
        onChangeText={setText}
        multiline
      />
      <TouchableOpacity onPress={onSend}>
        <Text style={styles.sendBtnText}>Send</Text>
      </TouchableOpacity>
    </View>
  )
}

export default ChatRoomMessageInputBar

const styles = StyleSheet.create({
  inputBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderTopWidth: 0.5,
    borderTopColor: '#DBDBDB',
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
  },
  sendBtnText: {
    color: '#0095F6',
    fontWeight: '700',
    fontSize: 15,
  },
})