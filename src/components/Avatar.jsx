import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';

export default function Avatar({ uri, initials, color = '#E0E0E0', size = 46 }) {
  
  // Calculate dynamic dimensions based on size prop
  const dynamicDimensions = {
    width: size,
    height: size,
    borderRadius: size / 2,
  };

  // ─── Render Profile Image ───
  if (uri) {
    return (
      <Image
        source={{ uri }}
        style={[styles.avatarBase, dynamicDimensions]}
        resizeMode="cover"
      />
    );
  }

  // ─── Render Fallback Initials ───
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

// ─── Optimized Stylesheet ──────────────────────────────────────────────────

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