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
 

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      {loading ? (
        <ActivityIndicator
          size="large"
          color="#3897F0"
          style={styles.ActIndicator}
        />
      ) : (
        <FlatList
          data={posts}
          keyExtractor={item => item.id}
          ListHeaderComponent={
            <StoriesPanel
              navigation={navigation}
            />
          }
          renderItem={({ item }) => <PostItem item={item} />}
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
  safeArea: {
    flex: 1,
    backgroundColor: '#fff',
  },
  ActIndicator :{
    marginTop : '40'
  }
});
