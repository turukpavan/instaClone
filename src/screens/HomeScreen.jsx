import {
  StyleSheet,
  FlatList,
  StatusBar,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useEffect, useState } from 'react';
import StoriesPanel from '../components/StoriesPanel';
import PostItem from '../components/PostItem';
import usePosts from '../hooks/usePosts';
import useImagePicker from '../hooks/useImagePicker';
import { createStory } from '../services/storiesService';
const HomeScreen = ({ navigation }) => {
  const { posts, loading, refreshing, refreshPosts, setPosts } = usePosts();

  const [imageUri, setImageUri] = useState(null);

  const { showPickerOptions } = useImagePicker(setImageUri);

  useEffect(() => {
    console.log('Selected image:', imageUri);

    if (!imageUri) return;

    const uploadStory = async () => {
      try {
        await createStory(imageUri);
        console.log('Story uploaded successfully');
        setImageUri(null);
      } catch (error) {
        console.log('Upload error:', error);
      }
    };

    uploadStory();
  }, [imageUri]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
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
          ListHeaderComponent={
            <StoriesPanel
              showPickerOptions={showPickerOptions}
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
});
