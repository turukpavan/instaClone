import { useEffect, useState } from 'react'
import Toast from 'react-native-toast-message' // Import Toast utility
import { fetchPosts, subscribeToPosts } from '../services/postService'
import { normalizePost } from '../utils/postUtils'
import { INITIAL_POSTS } from '../constants/dummyPosts'

const usePosts = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    // Pass an error callback if your subscribeToPosts service supports it
    const unsubscribe = subscribeToPosts(
      (data) => {
        const hasData = Array.isArray(data) && data.length > 0;
        setPosts(hasData ? data.map(normalizePost) : INITIAL_POSTS);
        setLoading(false);
      },
      (error) => {
        Toast.show({
          type: 'error',
          text1: 'Feed Sync Error',
          text2: 'Unable to stream latest posts.',
        });
        console.error("Post subscription error:", error);
        setLoading(false);
      }
    )

    return unsubscribe
  }, [])

  const refreshPosts = async () => {
    try {
      setRefreshing(true)
      const data = await fetchPosts()

      const hasData = Array.isArray(data) && data.length > 0;
      setPosts(hasData ? data.map(normalizePost) : INITIAL_POSTS);
    } catch (error) {
      // Visual alert for pull-to-refresh failures
      Toast.show({
        type: 'error',
        text1: 'Refresh Failed',
        text2: 'Could not load new posts. Please try again.',
      });
      console.error("Failed to refresh posts:", error);
    } finally {
      setRefreshing(false)
    }
  }

  return {
    posts,
    loading,
    refreshing,
    refreshPosts,
    setPosts,
  }
}

export default usePosts