import { useState, useEffect, useCallback } from 'react';
import Toast from 'react-native-toast-message';
import { searchUsers, toggleFollowUser } from '../services/userService';
import { fetchPosts } from '../services/postService';

export const useSearch = (currentUid) => {
  const [input, setInput] = useState('');
  const [activeChip, setActiveChip] = useState('For you');
  const [filteredAccounts, setFilteredAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState([]);
  const [postsLoading, setPostsLoading] = useState(false);
  const [loadingRowId, setLoadingRowId] = useState(null);

  const isSearching = input.trim().length > 0;

  // Fetch Explore Feed Grid Posts
  useEffect(() => {
    const loadExplorePosts = async () => {
      setPostsLoading(true);
      try {
        const fetchedPosts = await fetchPosts();
        setPosts(fetchedPosts);
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Explore Feed Error',
          text2: 'Could not load explore grid posts.',
        });
      } finally {
        setPostsLoading(false);
      }
    };
    loadExplorePosts();
  }, []);

  // Debounced User Search
  useEffect(() => {
    if (!input.trim()) {
      setFilteredAccounts([]);
      return;
    }

    const delayDebounce = setTimeout(async () => {
      setLoading(true);
      try {
        const results = await searchUsers(input, currentUid);
        setFilteredAccounts(results || []);
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Search Failed',
          text2: 'An error occurred while finding profiles.',
        });
      } finally {
        setLoading(false);
      }
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [input, currentUid]);

  // Central Follow Handler 
  const handleFollowToggle = useCallback(async (targetUid) => {
    setLoadingRowId(targetUid);
    try {
      const isFollowingNow = await toggleFollowUser(targetUid);
      if (isFollowingNow !== null) {
        setFilteredAccounts(prevAccounts =>
          prevAccounts.map(account => {
            if (account.uid !== targetUid) return account;
            const updatedFollowers = isFollowingNow
              ? [...(account.followers || []), currentUid]
              : (account.followers || []).filter(id => id !== currentUid);
            return { ...account, followers: updatedFollowers };
          })
        );
      }
    } catch (error) {
      console.error("Follow toggling failed:", error);
    } finally {
      setLoadingRowId(null);
    }
  }, [currentUid]);

  return {
    input,
    setInput,
    activeChip,
    setActiveChip,
    filteredAccounts,
    setFilteredAccounts,
    setLoadingRowId,
    loading,
    posts,
    postsLoading,
    loadingRowId,
    isSearching
  };
};