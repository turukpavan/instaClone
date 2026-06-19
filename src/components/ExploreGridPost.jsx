import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
} from 'react-native';

const { width } = Dimensions.get('window');
const TILE_SIZE = (width - 4) / 3;

export default function ExploreGridPost({ items = [] }) {
  // Handle empty posts array scenario
  if (!items || items.length === 0) {
    return (
      <View style={styles.noPostsContainer}>
        <Text style={styles.noPostsText}>No post available</Text>
      </View>
    );
  }

  // Chunk image items array into standard rows of 3 columns
  const rows = [];
  for (let i = 0; i < items.length; i += 3) {
    rows.push(items.slice(i, i + 3));
  }

  return (
    <View style={styles.gridContainer}>
      {rows.map((row, rowIndex) => (
        <View style={styles.gridRow} key={rowIndex}>
          {row.map(item => (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.8}
              style={styles.gridTile}
            >
              <Image
                source={{ uri: item.imageUrl }}
                style={styles.tileImage}
                resizeMode="cover"
              />
            </TouchableOpacity>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  gridContainer: { paddingHorizontal: 0 },
  gridRow: { flexDirection: 'row', gap: 2, marginBottom: 2 },
  gridTile: { width: TILE_SIZE, height: TILE_SIZE, backgroundColor: '#F3F4F6' },
  tileImage: { width: '100%', height: '100%' },
  noPostsContainer: {
    paddingVertical: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
  noPostsText: {
    fontSize: 15,
    fontWeight: '500',
    color: '#9CA3AF',
  },
});
