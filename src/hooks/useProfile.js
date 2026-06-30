import { useState, useEffect, useCallback } from 'react';
import Toast from 'react-native-toast-message';
import { fetchCurrentUserPosts } from '../services/postService';
import { fetchUser } from '../services/userService';
import { fetchStories } from '../services/storiesService';

export const useProfile = (activeUid, isCurrentUser) => {
  const [userData, setUserData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [myStory, setMyStory] = useState(null);
  const [loading, setLoading] = useState(true);

  // 🌟 1. Extracted and isolated the data loading function
  const refreshAllData = useCallback(async () => {
    if (!activeUid) return;
    
    try {
      // Fetch user metadata, posts, and stories concurrently to maximize performance
      const [uData, pData, allStories] = await Promise.all([
        fetchUser(activeUid),
        fetchCurrentUserPosts(activeUid),
        fetchStories()
      ]);

      if (uData) setUserData(uData);
      if (pData) setPosts(pData);

      // Compute story states elegantly
      if (isCurrentUser) {
        if (allStories?.length > 0 && allStories[0]?.isYou) {
          setMyStory(allStories[0]);
        } else {
          setMyStory(null); // Reset if story expired/deleted
        }
      } else {
        const theirStory = allStories?.find(story => story.userId === activeUid);
        setMyStory(theirStory || null);
      }
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Profile Error',
        text2: 'Failed to load profile data.',
      });
      // Re-throw the error so that the calling component's try/catch knows it failed
      throw error; 
    }
  }, [activeUid, isCurrentUser]);

  // Handle Initial Data Fetch on Mount
  useEffect(() => {
    let isMounted = true;

    const initializeData = async () => {
      setLoading(true);
      try {
        if (isMounted) {
          await refreshAllData();
        }
      } catch (error) {
        // Silent catch here since refreshAllData already triggers the Toast notification
        console.error("Initial profile load error:", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initializeData();

    return () => {
      isMounted = false; // Prevents updating state on an unmounted component branch
    };
  }, [refreshAllData]);

  return { 
    userData, 
    posts, 
    myStory, 
    loading,
    refreshAllData 
  };
};