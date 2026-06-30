import React, { useCallback } from 'react';
import {
  StyleSheet,
  FlatList,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import StoriesPanel from '../components/StoriesPanel';
import PostItem from '../components/PostItem';
import usePosts from '../hooks/usePosts';

const HomeScreen = ({ navigation }) => {
  const { posts, loading, refreshing, refreshPosts } = usePosts();

  // ✅ FIX 1: Extract and cache the render function reference 
  // Make sure your PostItem component is wrapped in React.memo internally!
  const renderPostItem = useCallback(({ item }) => (
    <PostItem item={item} />
  ), []);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      
      {/* ✅ FIX 2: We no longer hide the entire FlatList when loading. 
        The StoriesPanel will ALWAYS remain visible at the top, just like Instagram.
      */}
      <FlatList
        data={posts}
        keyExtractor={(item) => item.id}
        renderItem={renderPostItem} // ✅ Stable function pointer reference
        
        ListHeaderComponent={
          <StoriesPanel navigation={navigation} />
        }
        
        // Displays a spinner inside the body window ONLY if the array payload is empty and fetching data
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              size="large"
              color="#3897F0"
              style={styles.loadingSpinner}
            />
          ) : null
        }
        
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshPosts}
            tintColor="#3897F0"
          />
        }
        
        showsVerticalScrollIndicator={false}

        // ✅ FIX 3: Native Image Timeline performance tuners
        initialNumToRender={5}
        maxToRenderPerBatch={8}
        windowSize={5} // Keeps memory footprint compact
        removeClippedSubviews={true} // Unmounts off-screen feed images natively to conserve system RAM
      />
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  loadingSpinner: {
    marginTop: 60,
  },
});