// src/components/StoriesPanel.jsx

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';

import Toast from 'react-native-toast-message';
import { getAuth } from '@react-native-firebase/auth';
import Avatar from './Avatar';
import FeedHeader from './FeedHeader';
import { Plus } from 'lucide-react-native';
import useImagePicker from '../hooks/useImagePicker';
import { createStory, fetchStories } from '../services/storiesService';

const auth = getAuth();

const StoryItem = ({ item, onAddStory, onOpenStory, uploading }) => {
  return (
    <TouchableOpacity
      style={styles.storyItem}
      onPress={() => {
        if (item.isYou && !item.hasStory) {
          onAddStory();
        } else {
          onOpenStory(item);
        }
      }}
    >
      <View
        style={[
          styles.storyRing,
          item.isYou && !item.hasStory && styles.storyRingYou,
        ]}
      >
        <Avatar
          uri={item.imageUrl || item.profilePicture}
          initials={item.initial}
          size={61}
        />

        {item.isYou && (
          <TouchableOpacity
            style={styles.addBtn}
            onPress={onAddStory}
            disabled={uploading}
          >
            {uploading ? (
              <ActivityIndicator size="small" color="#fff" />
            ) : (
              <Plus size={15} color="#fff" />
            )}
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.storyUsername} numberOfLines={1}>
        {item.username}
      </Text>
    </TouchableOpacity>
  );
};

const StoriesPanel = ({ navigation }) => {
  const [stories, setStories] = useState([]);
  const [imageUri, setImageUri] = useState(null);
  const [uploading, setUploading] = useState(false);

  const { showPickerOptions } = useImagePicker(setImageUri);

  // Load stories
  const loadStories = async () => {
    try {
      const data = await fetchStories();
      setStories(data);
    } catch (error) {
      console.log('Fetch stories error:', error);
    }
  };

  // Initial fetch
  useEffect(() => {
    loadStories();
  }, []);

  // Upload story when image selected
  useEffect(() => {
    if (!imageUri) return;

    const uploadStory = async () => {
      setUploading(true);

      try {
        await createStory(imageUri);

        Toast.show({
          type: 'success',
          text1: 'Story uploaded',
          text2: 'Your story is now live 🚀',
        });

        await loadStories();
        setImageUri(null);
      } catch (error) {
        console.log('Upload error:', error);

        Toast.show({
          type: 'error',
          text1: 'Upload failed',
          text2: 'Something went wrong',
        });
      } finally {
        setUploading(false);
      }
    };

    uploadStory();
  }, [imageUri]);

  return (
    <View style={styles.storiesContainer}>
      <FeedHeader />

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.storiesScroll}
      >
        {stories.map(story => (
          <StoryItem
            key={story.id}
            item={story}
            uploading={uploading}
            onAddStory={showPickerOptions}
            onOpenStory={selectedStory =>
              navigation.navigate('ShowStories', {
                userId: selectedStory.userId,
                isOwner: selectedStory.userId === auth.currentUser?.uid,
              })
            }
          />
        ))}
      </ScrollView>

      <View style={styles.storiesDivider} />
    </View>
  );
};

export default StoriesPanel;

const styles = StyleSheet.create({
  storiesContainer: {
    backgroundColor: '#fff',
  },

  storiesScroll: {
    paddingHorizontal: 10,
    paddingVertical: 10,
  },

  storyItem: {
    alignItems: 'center',
    marginHorizontal: 6,
    width: 70,
  },

  storyRing: {
    width: 68,
    height: 68,
    borderRadius: 34,
    padding: 2,
    borderWidth: 2,
    borderColor: '#C13584',
  },

  storyRingYou: {
    borderColor: '#DBDBDB',
  },

  addBtn: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    backgroundColor: '#0095F6',
    width: 25,
    height: 25,
    borderRadius: 12.5,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: '#fff',
  },

  storyUsername: {
    fontSize: 11,
    color: '#262626',
    marginTop: 4,
    textAlign: 'center',
  },

  storiesDivider: {
    height: 0.5,
    backgroundColor: '#DBDBDB',
  },
});