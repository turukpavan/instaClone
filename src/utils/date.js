export const formatMessageTime = (timestamp) => {
  if (!timestamp) return 'Sending...';

  try {
    const date =
      typeof timestamp.toDate === 'function'
        ? timestamp.toDate()
        : new Date(timestamp);

    if (isNaN(date.getTime())) return 'Sending...';

    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch (error) {
    return 'Sending...';
  }
};