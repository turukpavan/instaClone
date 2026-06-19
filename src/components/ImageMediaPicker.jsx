import React from 'react';
import { View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import Icon from './Icon';

const ImageMediaPicker = ({ imageUri, onPress, disabled }) => {
  return (
    <TouchableOpacity
      style={styles.imagePicker}
      onPress={onPress}
      activeOpacity={0.85}
      disabled={disabled}
    >
      {imageUri ? (
        <>
          <Image source={{ uri: imageUri }} style={styles.previewImage} />
          <View style={styles.rePickBadge}>
            <Icon name="camera" size={14} color="#fff" />
          </View>
        </>
      ) : (
        <View style={styles.placeholderBox}>
          <Icon name="image" size={48} color="#C7C7CC" />
          <Text style={styles.placeholderTitle}>Add a photo</Text>
          <Text style={styles.placeholderSub}>
            Tap to choose from camera or gallery
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

export default ImageMediaPicker;

const styles = StyleSheet.create({
  imagePicker: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F2F2F7',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  previewImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  rePickBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: 'rgba(0,0,0,0.55)',
    borderRadius: 20,
    padding: 8,
  },
  placeholderBox: {
    alignItems: 'center',
    gap: 8,
  },
  placeholderTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#3A3A3C',
    marginTop: 4,
  },
  placeholderSub: {
    fontSize: 13,
    color: '#AEAEB2',
    textAlign: 'center',
    paddingHorizontal: 32,
  },
});
