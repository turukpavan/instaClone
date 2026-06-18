// src/screens/HomeScreen.jsx
import {
  StyleSheet,
  FlatList,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import FeedHeader from '../components/FeedHeader';
import StoriesPanel from '../components/StoriesPanel';
import PostItem from '../components/PostItem';
import usePosts from '../hooks/usePosts';

const HomeScreen = () => {
  const { posts, loading, refreshing, refreshPosts, setPosts } = usePosts();

  const handleLike = id => {
    setPosts(prev =>
      prev.map(p =>
        p.id === id
          ? {
              ...p,
              liked: !p.liked,
              likesCount: p.liked ? p.likesCount - 1 : p.likesCount + 1,
            }
          : p,
      ),
    );
  };

  const handleSave = id => {
    setPosts(prev =>
      prev.map(p => (p.id === id ? { ...p, saved: !p.saved } : p)),
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <FeedHeader />
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#3897F0"
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={item => item.id}
          ListHeaderComponent={<StoriesPanel />}
          renderItem={({ item }) => (
            <PostItem item={item} onLike={handleLike} onSave={handleSave} />
          )}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={refreshPosts}
              tintColor="#3897F0"
            />
          }
          showsVerticalScrollIndicator={false}
        />
      )}
    </SafeAreaView>
  );
};

export default HomeScreen;

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
});
