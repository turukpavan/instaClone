// src/components/StoriesPanel.jsx

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';

import { getAuth } from '@react-native-firebase/auth';

import firestore, {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
} from '@react-native-firebase/firestore';
import Avatar from './Avatar';
import FeedHeader from './FeedHeader';
import { Plus } from 'lucide-react-native'; 

const db = getFirestore();
const auth = getAuth();

const StoryItem = ({ item, onAddStory, onOpenStory }) => {
  const [user, setUser] = useState({});
 

  useEffect(() => {
     const getUser = async () => {
    if (!item.id) {
      console.error('fetchUser error: No UID provided');
      return null;
    }

    try {
      const doc = await firestore().collection('users').doc(item.id).get();

      if (doc.exists) {
        setUser(doc.data());
      }

      return null;
    } catch (error) {
      console.error('Error fetching user:', error);
      return null;
    }
  };
    getUser();
  }, [item.id]);

  console.log(user);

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
        <Avatar uri={user.profilePicture} initials={user.initial} size={61} />

        {item.isYou && (
          <TouchableOpacity 
          style={styles.addBtn}
          onPress={()=>onAddStory()}
          >
            <Plus size={15}/>
          </TouchableOpacity>
        )}
      </View>

      <Text style={styles.storyUsername} numberOfLines={1}>
        {item.username}
      </Text>
    </TouchableOpacity>
  );
};

const StoriesPanel = ({ showPickerOptions, navigation }) => {
  const [stories, setStories] = useState([]);

  useEffect(() => {
    fetchStories();
  }, []);

  const fetchStories = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser) return;

    const now = new Date();

    const q = query(collection(db, 'stories'), where('expiresAt', '>', now));

    const snapshot = await getDocs(q);

    const groupedStories = {};
    let hasMyStory = false;

    snapshot.forEach(doc => {
      const story = doc.data();

      if (!groupedStories[story.userId]) {
        groupedStories[story.userId] = {
          id: story.userId,
          username: story.username,
          avatar: story.userAvatar,
          userId: story.userId,
          hasStory: true,
        };
      }

      if (story.userId === currentUser.uid) {
        hasMyStory = true;
      }
    });

    const storiesArray = Object.values(groupedStories).filter(
      story => story.userId !== currentUser.uid,
    );

    storiesArray.unshift({
      id: currentUser.uid,
      userId: currentUser.uid,
      username: 'Your Story',
      avatar: currentUser.photoURL || 'https://i.pravatar.cc/150?img=1',
      isYou: true,
      hasStory: hasMyStory,
    });

    setStories(storiesArray);
  };

  return (
    <View style={styles.storiesContainer}>
      <FeedHeader/>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.storiesScroll}
      >
        {stories.map(story => (
          <StoryItem
            key={story.id}
            item={story}
            onAddStory={showPickerOptions}
            onOpenStory={stry =>
              navigation.navigate('ShowStories', {
                userId: stry.userId,
                isOwner: stry.userId === auth.currentUser.uid,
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

  storyAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 2,
    borderColor: '#fff',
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

  addBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 18,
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
