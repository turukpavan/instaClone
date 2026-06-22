 const timeAgo = (date) => {
  const seconds = Math.floor((new Date() - date) / 1000)

  if (seconds < 60) return 'Just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`

  return `${Math.floor(seconds / 86400)}d ago`
}

export const normalizePost = (post) => ({
  id: post.id ?? post.postId,
  username: post.username ?? 'unknown',
  initial : post.initial,
  profilePicture: post.profilePicture ?? '',
  imageUrl: post.imageUrl ?? '',
  caption: post.caption ?? '',
  likesCount: post.likesCount ?? 0,
  hashtags: post.hashtags ?? [],
  liked: false,
  saved: false,
  location: post.location,
  time: post.createdAt?.toDate
    ? timeAgo(post.createdAt.toDate())
    : 'Just now',
})