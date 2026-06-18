// src/components/StoriesPanel.jsx
import React from 'react';
import { View, Text, StyleSheet, ScrollView, Image, TouchableOpacity } from 'react-native';

const STORIES = [
  { id: '1', username: 'Your Story', avatar: 'https://i.pravatar.cc/150?img=1', isYou: true },
  { id: '2', username: 'john_doe',   avatar: 'https://i.pravatar.cc/150?img=2' },
  { id: '3', username: 'jane_smith', avatar: 'https://i.pravatar.cc/150?img=3' },
  { id: '4', username: 'mike_rn',    avatar: 'https://i.pravatar.cc/150?img=4' },
  { id: '5', username: 'sara_99',    avatar: 'https://i.pravatar.cc/150?img=5' },
  { id: '6', username: 'dev_alex',   avatar: 'https://i.pravatar.cc/150?img=6' },
  { id: '7', username: 'lisa_k',     avatar: 'https://i.pravatar.cc/150?img=7' },
];

const StoryItem = ({ item }) => (
  <TouchableOpacity style={styles.storyItem}>
    <View style={[styles.storyRing, item.isYou && styles.storyRingYou]}>
      <Image source={{ uri: item.avatar }} style={styles.storyAvatar} />
      {item.isYou && (
        <View style={styles.addBtn}>
          <Text style={styles.addBtnText}>+</Text>
        </View>
      )}
    </View>
    <Text style={styles.storyUsername} numberOfLines={1}>
      {item.username}
    </Text>
  </TouchableOpacity>
);

const StoriesPanel = () => (
  <View style={styles.storiesContainer}>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.storiesScroll}
    >
      {STORIES.map(story => (
        <StoryItem key={story.id} item={story} />
      ))}
    </ScrollView>
    <View style={styles.storiesDivider} />
  </View>
);

export default StoriesPanel;

const styles = StyleSheet.create({
  storiesContainer: { backgroundColor: '#fff' },
  storiesScroll: { paddingHorizontal: 10, paddingVertical: 10 },
  storyItem: { alignItems: 'center', marginHorizontal: 6, width: 70 },
  storyRing: {
    width: 68, height: 68,
    borderRadius: 34,
    padding: 2,
    borderWidth: 2,
    borderColor: '#C13584',
  },
  storyRingYou: { borderColor: '#DBDBDB' },
  storyAvatar: { width: 60, height: 60, borderRadius: 30, borderWidth: 2, borderColor: '#fff' },
  addBtn: {
    position: 'absolute', bottom: 0, right: 0,
    backgroundColor: '#0095F6',
    width: 20, height: 20,
    borderRadius: 10,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#fff',
  },
  addBtnText: { color: '#fff', fontSize: 14, fontWeight: '700', lineHeight: 18 },
  storyUsername: { fontSize: 11, color: '#262626', marginTop: 4, textAlign: 'center' },
  storiesDivider: { height: 0.5, backgroundColor: '#DBDBDB' },
});