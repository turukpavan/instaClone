import { useState, useEffect } from 'react';
import Toast from 'react-native-toast-message';
import { fetchCurrentUserPosts } from '../services/postService';
import { fetchUser } from '../services/userService';
import { fetchStories } from '../services/storiesService';

export const useProfile = (activeUid, isCurrentUser) => {
  const [userData, setUserData] = useState(null);
  const [posts, setPosts] = useState([]);
  const [myStory, setMyStory] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!activeUid) return;

    let isMounted = true;

    const initializeData = async () => {
      try {
        setLoading(true);

        // Fetch user metadata and posts concurrently to maximize performance
        const [uData, pData, allStories] = await Promise.all([
          fetchUser(activeUid),
          fetchCurrentUserPosts(activeUid),
          fetchStories()
        ]);

        if (!isMounted) return;

        if (uData) setUserData(uData);
        if (pData) setPosts(pData);

        // Compute story states elegantly
        if (isCurrentUser) {
          if (allStories?.length > 0 && allStories[0]?.isYou) {
            setMyStory(allStories[0]);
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
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initializeData();

    return () => {
      isMounted = false; // Prevents updating state on an unmounted component
    };
  }, [activeUid, isCurrentUser]);

  return { userData, posts, myStory, loading };
};