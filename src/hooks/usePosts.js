import { useEffect, useState } from 'react'
import { fetchPosts, subscribeToPosts } from '../services/postService'
import { normalizePost } from '../utils/postUtils'
import { INITIAL_POSTS } from '../constants/dummyPosts'

const usePosts = () => {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    const unsubscribe = subscribeToPosts((data) => {
      setPosts(
        data.length ? data.map(normalizePost) : INITIAL_POSTS
      )
      setLoading(false)
    })

    return unsubscribe
  }, [])

  const refreshPosts = async () => {
    setRefreshing(true)

    const data = await fetchPosts()

    setPosts(
      data.length ? data.map(normalizePost) : INITIAL_POSTS
    )

    setRefreshing(false)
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