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

  // 🌟 1. Standalone, reusable function to fetch explore feed posts
  const loadExplorePosts = useCallback(async () => {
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
  }, []);

  // 🌟 2. Standalone, reusable function to execute the active profile search
  const executeUserSearch = useCallback(async (searchQuery) => {
    if (!searchQuery.trim()) {
      setFilteredAccounts([]);
      return;
    }
    setLoading(true);
    try {
      const results = await searchUsers(searchQuery, currentUid);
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
  }, [currentUid]);

  // 🌟 3. THE REFRESH FUNCTION: Context-aware data refreshing action
  const refreshAllData = useCallback(async () => {
    if (isSearching) {
      // If the user has typed text, refresh the active account list matching that text
      await executeUserSearch(input);
    } else {
      // If the input is empty, refresh the main explore grid posts
      await loadExplorePosts();
    }
  }, [isSearching, input, executeUserSearch, loadExplorePosts]);

  // Handle Initial Explore Mount
  useEffect(() => {
    loadExplorePosts();
  }, [loadExplorePosts]);

  // Handle Debounced Search Typing Changes
  useEffect(() => {
    if (!input.trim()) {
      setFilteredAccounts([]);
      return;
    }

    const delayDebounce = setTimeout(() => {
      executeUserSearch(input);
    }, 400);

    return () => clearTimeout(delayDebounce);
  }, [input, executeUserSearch]);

  // Central Follow Handler 
   useCallback(async (targetUid) => {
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
    isSearching,
    refreshAllData // 👈 🌟 NOW CLEANLY EXPORTED FOR THE SCREEN
  };
};