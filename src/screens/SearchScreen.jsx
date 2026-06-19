import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import Toast from 'react-native-toast-message'; // Import Toast utility

// Standalone Component Imports
import ExploreGridPost from '../components/ExploreGridPost';
import SearchAccountRow from '../components/SearchAccountRow';

// Import your Firebase services
import { searchUsers } from '../services/userService'; 
import { fetchPosts } from "../services/postService";
import { getAuth } from '@react-native-firebase/auth';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CHIPS } from '../constants/chips';
import { Search } from 'lucide-react-native';

export default function InstagramSearchScreen() {
  const [input, setInput] = useState('');
  const [activeChip, setActiveChip] = useState('For you');
  
  // States for Live Database Search & Feed
  const [filteredAccounts, setFilteredAccounts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState([]); 
  const [postsLoading, setPostsLoading] = useState(false); 

  const currentUid = getAuth().currentUser?.uid;
  const isSearching = input.trim().length > 0;

  // 1. Fetch explore posts from Firestore on component mount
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

  // 2. Trigger live user search when input updates
useEffect(() => {
  if (!input.trim()) {
    setFilteredAccounts([]);
    return;
  }

  const delayDebounce = setTimeout(async () => {
    setLoading(true);
    try {
      const results = await searchUsers(input, currentUid);
      setFilteredAccounts(results);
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

  return (
    <SafeAreaView style={styles.safe}>
      {/* Search Bar Container */}
      <View style={styles.searchBar}>
        <View style={styles.searchInputWrap}>
          <Search size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor="#9CA3AF"
            value={input}
            onChangeText={setInput}
            autoCorrect={false}
            autoCapitalize="none"
          />
          {input.length > 0 && (
            <TouchableOpacity onPress={() => setInput('')} activeOpacity={0.7}>
              <Text style={styles.clearIcon}>✕</Text>
            </TouchableOpacity>
          )}
        </View>
        {isSearching && (
          <TouchableOpacity onPress={() => setInput('')} activeOpacity={0.7}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView
        style={styles.scroll}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {!isSearching ? (
          <>
            {/* Category Chips Selection Row */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.chips}
            >
              {CHIPS.map(chip => (
                <TouchableOpacity
                  key={chip}
                  style={[
                    styles.chip,
                    activeChip === chip && styles.chipActive,
                  ]}
                  onPress={() => setActiveChip(chip)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      activeChip === chip && styles.chipTextActive,
                    ]}
                  >
                    {chip}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Render loading spinner or explore grid based on Firestore state */}
            {postsLoading ? (
              <ActivityIndicator size="large" color="#111827" style={{ marginTop: 40 }} />
            ) : (
              <ExploreGridPost items={posts} />
            )}
          </>
        ) : (
          <>
            <Text style={styles.sectionLabel}>Accounts</Text>
            
            {loading ? (
              <ActivityIndicator size="small" color="#111827" style={{ marginTop: 20 }} />
            ) : filteredAccounts.length > 0 ? (
              filteredAccounts.map(item => (
                <SearchAccountRow key={item.docId || item.uid} item={item} />
              ))
            ) : (
              <Text style={styles.emptyMsg}>No Account Found</Text>
            )}
            <View style={{ height: 24 }} />
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  scroll: { flex: 1 },

  // Search bar
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#E5E7EB',
    backgroundColor: '#fff',
    gap: 10,
  },
  searchInputWrap: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F3F4F6',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    gap: 8,
  },
  searchIcon: { fontSize: 14 },
  searchInput: { flex: 1, fontSize: 15, color: '#111827', padding: 0 },
  clearIcon: { fontSize: 12, color: '#9CA3AF' },
  cancelText: { fontSize: 14, color: '#6B7280' },

  // Chips
  chips: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  chip: {
    backgroundColor: '#F3F4F6',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#E5E7EB',
  },
  chipActive: { backgroundColor: '#111827', borderColor: '#111827' },
  chipText: { fontSize: 13, color: '#6B7280' },
  chipTextActive: { color: '#fff' },

  // Account search section styling
  sectionLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 4,
  },
  emptyMsg: {
    fontSize: 13,
    color: '#9CA3AF',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
});