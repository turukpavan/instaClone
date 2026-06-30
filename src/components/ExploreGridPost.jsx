import React, { memo } from 'react'; // 1. Import memo
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Dimensions,
  FlatList,
} from 'react-native';

const { width } = Dimensions.get('window');
const TILE_SIZE = (width - 4) / 3;

// 2. Extract into a highly optimized, isolated memo child
const GridTileItem = memo(({ item }) => {
  return (
    <TouchableOpacity
      activeOpacity={0.8}
      style={styles.gridTile}
      onPress={() => /* Add navigation or preview action callback if needed */ null}
    >
      <Image
        source={{ uri: item.imageUrl }}
        style={styles.tileImage}
        resizeMode="cover"
      />
    </TouchableOpacity>
  );
});

// Isolated List Empty View
const EmptyComponent = memo(() => (
  <View style={styles.noPostsContainer}>
    <Text style={styles.noPostsText}>No post available</Text>
  </View>
));

export default function ExploreGridPost({ items = [] }) {
  
  // 3. Keep renderItem clean and lightweight using the memoized component
  const renderGridItem = ({ item }) => <GridTileItem item={item} />;

  return (
    <FlatList
      data={items}
      renderItem={renderGridItem}
      keyExtractor={item => item.id.toString()}
      numColumns={3}
      columnWrapperStyle={styles.columnWrapper}
      ListEmptyComponent={EmptyComponent}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true} 
      initialNumToRender={12} // Optimization: Don't overload the bridge on initialization
      maxToRenderPerBatch={12} // Optimization: Controls layout increments incrementally
      windowSize={5} // Optimization: Keeps memory footprint small
    />
  );
}

const styles = StyleSheet.create({
  columnWrapper: {
    gap: 2, 
    marginBottom: 2, 
  },
  gridTile: {
    width: TILE_SIZE,
    height: TILE_SIZE,
    backgroundColor: '#F3F4F6',
  },
  tileImage: {
    width: '100%',
    height: '100%',
  },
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