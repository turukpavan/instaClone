import React, { useEffect, useState, useRef, useCallback } from 'react';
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

import {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
  orderBy,
} from '@react-native-firebase/firestore';

import { StatusBar as RNStatusBar } from 'react-native';
const db = getFirestore();
const STATUS_BAR_HEIGHT = RNStatusBar.currentHeight ?? 44;
const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

const STORY_DURATION = 5000; // 5 seconds per story

const ShowStoriesScreen = ({ route, navigation }) => {
  const { userId, isOwner } = route.params;

  const [stories, setStories] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [user, setUser] = useState(null);

  // One Animated.Value per story for the progress bars
  const progressAnims = useRef([]);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const elapsedRef = useRef(0);

  // ─── Fetch user info ───────────────────────────────────────────────────
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const doc = await getFirestore().collection('users').doc(userId).get();
        if (doc.exists) setUser(doc.data());
      } catch (e) {
        console.error(e);
      }
    };
    fetchUser();
  }, [userId]);

  // ─── Fetch stories ─────────────────────────────────────────────────────
  useEffect(() => {
    const fetchStories = async () => {
      const q = query(
        collection(db, 'stories'),
        where('userId', '==', userId),
        orderBy('createdAt', 'asc'),
      );
      const snapshot = await getDocs(q);
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setStories(data);

      // Create one Animated.Value (0→1) per story
      progressAnims.current = data.map(() => new Animated.Value(0));
    };
    fetchStories();
  }, [userId]);

  // ─── Progress animation logic ──────────────────────────────────────────
  const startProgress = useCallback(
    (index, fromValue = 0) => {
      if (!progressAnims.current[index]) return;

      progressAnims.current[index].setValue(fromValue);
      startTimeRef.current = Date.now();
      elapsedRef.current = fromValue * STORY_DURATION;

      const remaining = STORY_DURATION - elapsedRef.current;

      timerRef.current = Animated.timing(progressAnims.current[index], {
        toValue: 1,
        duration: remaining,
        useNativeDriver: false,
      });

      timerRef.current.start(({ finished }) => {
        if (finished) {
          goNext(index);
        }
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [stories.length],
  );

  const stopProgress = useCallback(() => {
    if (timerRef.current) {
      timerRef.current.stop();
      timerRef.current = null;
    }
  }, []);

  // Start animation whenever currentIndex or stories change
  useEffect(() => {
    if (!stories.length) return;
    stopProgress();
    // Fill all bars before current index, reset current & beyond
    progressAnims.current.forEach((anim, i) => {
      if (i < currentIndex) anim.setValue(1);
      else if (i > currentIndex) anim.setValue(0);
    });
    if (!paused) startProgress(currentIndex, 0);

    return () => stopProgress();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentIndex, stories]);

  // ─── Navigation helpers ────────────────────────────────────────────────
  const goNext = useCallback(
    index => {
      const next = (index ?? currentIndex) + 1;
      if (next >= stories.length) {
        navigation.goBack();
      } else {
        setCurrentIndex(next);
      }
    },
    [currentIndex, stories.length, navigation],
  );

  const goPrev = useCallback(() => {
    const prev = currentIndex - 1;
    if (prev < 0) {
      navigation.goBack();
    } else {
      setCurrentIndex(prev);
    }
  }, [currentIndex, navigation]);

  // ─── Tap zones ─────────────────────────────────────────────────────────
  const handleLeftTap = () => goPrev();
  const handleRightTap = () => goNext(currentIndex);

  // ─── Long press to pause ───────────────────────────────────────────────
  const handleLongPress = () => {
    stopProgress();
    setPaused(true);
  };

  const handlePressOut = () => {
    if (paused) {
      setPaused(false);
      const elapsed = progressAnims.current[currentIndex]._value ?? 0;
      startProgress(currentIndex, elapsed);
    }
  };

  if (!stories.length) return null;

  const currentStory = stories[currentIndex];
  const timeAgo = currentStory?.createdAt?.toDate
    ? formatTimeAgo(currentStory.createdAt.toDate())
    : '';

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="white" barStyle="dark-content" />
      {/* ── Story image ── */}
      <Image
        source={{ uri: currentStory.imageUrl }}
        style={styles.storyImage}
      />

      {/* ── Dark gradient overlay (top) ── */}
      <View style={styles.topGradient} />

      {/* ── Progress bars ── */}
      <View style={styles.progressContainer}>
        {stories.map((_, i) => (
          <View key={i} style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width:
                    i < currentIndex
                      ? '100%'
                      : i === currentIndex
                      ? progressAnims.current[i]?.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0%', '100%'],
                        })
                      : '0%',
                },
              ]}
            />
          </View>
        ))}
      </View>

      {/* ── Header: avatar + username + time ── */}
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

        {/* Close button */}
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
        >
          <Text style={styles.closeIcon}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* ── Tap zones ── */}
      <View style={styles.tapZones} pointerEvents="box-none">
        <TouchableOpacity
          style={styles.leftZone}
          onPress={handleLeftTap}
          onLongPress={handleLongPress}
          onPressOut={handlePressOut}
          activeOpacity={1}
        />
        <TouchableOpacity
          style={styles.rightZone}
          onPress={handleRightTap}
          onLongPress={handleLongPress}
          onPressOut={handlePressOut}
          activeOpacity={1}
        />
      </View>
    </View>
  );
};

// ─── tiny helper ──────────────────────────────────────────────────────────────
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
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  storyImage: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    resizeMode: 'cover',
    position: 'absolute',
  },

  // dark scrim so bars & header are readable
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 120,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },

  // ── Progress bars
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
  progressFill: {
    height: '100%',
    backgroundColor: '#fff',
    borderRadius: 2,
  },

  // ── Header
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 10,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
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
  avatarInitial: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  username: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  timeAgo: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
  },
  closeIcon: {
    color: '#fff',
    fontSize: 20,
    fontWeight: '300',
  },

  // ── Tap zones (full screen, split left / right)
  tapZones: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
  },
  leftZone: {
    flex: 1,
  },
  rightZone: {
    flex: 2,
  },
});
