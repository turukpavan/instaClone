import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

export default function Avatar({ uri, initials, color = '#E0E0E0', size = 46 }) {
  
  const dynamicDimensions = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[styles.avatarBase, dynamicDimensions]}
        resizeMode="cover"
      />
    );
  }

  return (
    <View
      style={[
        styles.avatarBase,
        styles.fallbackContainer,
        dynamicDimensions,
        { backgroundColor: color }, // Kept inline since color can vary dynamically per user
      ]}
    >
      <Text style={[styles.avatarText, { fontSize: size * 0.35 }]}>
        {initials?.toUpperCase() || '?'}
      </Text>
    </View>
  );
}


const styles = StyleSheet.create({
  avatarBase: {
    overflow: 'hidden',
  },
  fallbackContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    fontWeight: '600',
    color: '#fff',
  },
});