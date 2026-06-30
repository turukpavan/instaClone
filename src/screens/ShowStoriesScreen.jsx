import React, {
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from 'react';
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  StatusBar,
  Text,
} from 'react-native';
import { StatusBar as RNStatusBar } from 'react-native';
import { useStoryData } from '../hooks/useStoryData';
const STATUS_BAR_HEIGHT = RNStatusBar.currentHeight ?? 44;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');
const STORY_DURATION = 5000;

const StoryProgressBar = React.memo(({ index, currentIndex, activeAnim }) => {
  const width = activeAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <View style={styles.progressTrack}>
      <Animated.View style={[styles.progressFill, { width }]} />
    </View>
  );
});

const ShowStoriesScreen = ({ route, navigation }) => {
  const { userId } = route.params;
  const { stories, user, loading } = useStoryData(userId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Keep a stable, unified Animated value tracking progress strictly from 0 to 1
  const storyProgress = useRef(new Animated.Value(0)).current;
  const timerRef = useRef(null);

  // Track elapsed percentage precisely using a non-state reference safely
  const progressRatio = useRef(0);

  const goNext = useCallback(() => {
    if (currentIndex + 1 >= stories.length) {
      navigation.goBack();
    } else {
      storyProgress.setValue(0);
      progressRatio.current = 0;
      setCurrentIndex(prev => prev + 1);
    }
  }, [currentIndex, stories.length, navigation, storyProgress]);

  const goPrev = useCallback(() => {
    if (currentIndex - 1 < 0) {
      navigation.goBack();
    } else {
      storyProgress.setValue(0);
      progressRatio.current = 0;
      setCurrentIndex(prev => prev - 1);
    }
  }, [currentIndex, navigation, storyProgress]);

  // Clean listener implementation tracking progress changes cleanly without relying on private fields
  useEffect(() => {
    const listenerId = storyProgress.addListener(({ value }) => {
      progressRatio.current = value;
    });
    return () => storyProgress.removeListener(listenerId);
  }, [storyProgress]);

  const startAnimation = useCallback(
    (fromValue = 0) => {
      if (timerRef.current) timerRef.current.stop();

      storyProgress.setValue(fromValue);
      const remainingDuration = STORY_DURATION * (1 - fromValue);

      timerRef.current = Animated.timing(storyProgress, {
        toValue: 1,
        duration: remainingDuration,
        useNativeDriver: false, // Required for width style properties layout
      });

      timerRef.current.start(({ finished }) => {
        if (finished) goNext();
      });
    },
    [storyProgress, goNext],
  );

  // Unified controller orchestrating sync timing blocks safely
  useEffect(() => {
    if (loading || !stories.length || paused) return;

    startAnimation(progressRatio.current);

    return () => {
      if (timerRef.current) timerRef.current.stop();
    };
  }, [currentIndex, loading, paused, stories.length, startAnimation]);

  const handleLongPress = () => {
    setPaused(true);
    if (timerRef.current) timerRef.current.stop();
  };

  const handlePressOut = () => {
    setPaused(false);
  };

  const currentStory = stories[currentIndex];
  const timeAgo = useMemo(() => {
    if (!currentStory?.createdAt?.toDate) return '';
    return formatTimeAgo(currentStory.createdAt.toDate());
  }, [currentStory]);

  if (loading || !stories.length) return <View style={styles.container} />;

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="light-content"
      />

      <Image
        source={{ uri: currentStory.imageUrl }}
        style={styles.storyImage}
      />
      <View style={styles.topGradient} />

      {/* Progress Bars Indicator Layer */}
      <View style={styles.progressContainer}>
        {stories.map((item, i) => {
          // Construct deterministic animations passed seamlessly per index bar
          let animValue;
          if (i < currentIndex) animValue = new Animated.Value(1);
          else if (i > currentIndex) animValue = new Animated.Value(0);
          else animValue = storyProgress;

          return (
            <StoryProgressBar
              key={item.id}
              index={i}
              currentIndex={currentIndex}
              activeAnim={animValue}
            />
          );
        })}
      </View>

      {/* Profile Info Overlay Row */}
      <View style={styles.header}>
        <View style={styles.userRow}>
          {user?.profilePicture ? (
            <Image
              source={{ uri: user.profilePicture }}
              style={styles.avatar}
            />
          ) : (
            <View style={[styles.avatar, styles.avatarFallback]}>
              <Text style={styles.avatarInitial}>{user?.initial ?? '?'}</Text>
            </View>
          )}
          <Text style={styles.username}>{user?.username ?? ''}</Text>
          {!!timeAgo && <Text style={styles.timeAgo}>{timeAgo}</Text>}
        </View>

        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12}>
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* Transparent Clickable Gesture Zones */}
      <View style={styles.tapZones} pointerEvents="box-none">
        <TouchableOpacity
          style={styles.leftZone}
          onPress={goPrev}
          onLongPress={handleLongPress}
          onPressOut={handlePressOut}
          activeOpacity={1}
        />
        <TouchableOpacity
          style={styles.rightZone}
          onPress={goNext}
          onLongPress={handleLongPress}
          onPressOut={handlePressOut}
          activeOpacity={1}
        />
      </View>
    </View>
  );
};

function formatTimeAgo(date) {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export default ShowStoriesScreen;

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  storyImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    resizeMode: 'cover',
    position: 'absolute',
  },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: 'rgba(0,0,0,0.45)',
  },
  progressContainer: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    paddingTop: STATUS_BAR_HEIGHT + 8,
    gap: 4,
  },
  progressTrack: {
    flex: 1,
    height: 2.5,
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: 2,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', backgroundColor: '#fff', borderRadius: 2 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  userRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: '#fff',
  },
  avatarFallback: {
    backgroundColor: '#555',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: { color: '#fff', fontSize: 14, fontWeight: '700' },
  username: { color: '#fff', fontSize: 14, fontWeight: '600' },
  timeAgo: { color: 'rgba(255,255,255,0.65)', fontSize: 12 },
  closeIcon: { color: '#fff', fontSize: 20, fontWeight: '300' },
  tapZones: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  leftZone: { flex: 1 },
  rightZone: { flex: 2 },
});
