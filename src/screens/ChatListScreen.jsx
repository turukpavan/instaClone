import React, { useState, useEffect, useCallback } from 'react'; // 1. Added useCallback
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  StatusBar,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAuth } from '@react-native-firebase/auth';
import { getApp } from '@react-native-firebase/app';
import Toast from 'react-native-toast-message'; 
import { subscribeToEnrichedChats } from '../services/chatService';
import { searchUsers } from '../services/userService';

// UI Layout Blocks
import EmptyChat from '../components/EmptyChat';
import EmptySearchResult from '../components/EmptySearchResult';
import SearchResult from '../components/SearchResult';
import ChatItem from '../components/ChatItem';
import { Search, X } from 'lucide-react-native';

const ChatListScreen = ({ navigation }) => {
  const [chats, setChats] = useState([]);
  const [search, setSearch] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [loadingChats, setLoadingChats] = useState(true);
  
  const auth = getAuth(getApp());
  const myUid = auth.currentUser?.uid;

  // ── 1. Fetch Real-Time Chats Channel ───────────────────────────
  useEffect(() => {
    if (!myUid) return;

    const unsubscribe = subscribeToEnrichedChats(
      myUid, 
      (chatss) => {
        setChats(chatss);
        setLoadingChats(false);
      },
      () => {
        Toast.show({
          type: 'error',
          text1: 'Sync Error',
          text2: 'Failed to retrieve your messages.',
        });
        setLoadingChats(false);
      }
    );

    return unsubscribe;
  }, [myUid]);

  // ── 2. Debounced Remote Search Operations ─────────────────────
  useEffect(() => {
    if (!search.trim()) {
      setSearchResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const users = await searchUsers(search, myUid);
        setSearchResults(users);
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Search Failed',
          text2: 'Could not fetch user results.',
        });
      } finally {
        setSearching(false);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [search, myUid]);

  const isSearching = search.trim().length > 0;

  // ✅ FIX 1: Wrap global router handles in useCallback to guarantee identical pointers
  const goToChat = useCallback((user) => {
    const targetUid = user.userId || user.uid || user.docId;

    if (!targetUid) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Unable to start conversation with this user.',
      });
      return;
    }

    navigation.navigate('ChatRoom', {
      userId: targetUid,
      username: user.username,
      avatar: user.avatar || user.profilePicture || '',
      isOnline: user.isOnline || false,
    });
  }, [navigation]);

  // ✅ FIX 2: Extracted standalone item dispatcher callback for Search Results
  const handlePressSearchResult = useCallback((userData) => {
    setSearch('');
    goToChat(userData);
  }, [goToChat]);

  // ✅ FIX 3: Extracted render functions for FlatLists to avoid inline functions
  const renderSearchResultItem = useCallback(({ item }) => (
    <SearchResult item={item} onPressMessage={handlePressSearchResult} />
  ), [handlePressSearchResult]);

  const renderChatItem = useCallback(({ item }) => (
    <ChatItem item={item} goToChat={goToChat} />
  ), [goToChat]);

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* Screen Header Elements */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} activeOpacity={0.7}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {auth.currentUser?.displayName || 'Messages'}
        </Text>
      </View>

      {/* Search Bar Block */}
      <View style={styles.searchWrapper}>
        <Search size={20} color="#999" />
        <TextInput
          style={styles.searchInput}
          placeholder="Search users..."
          placeholderTextColor="#999"
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch('')} activeOpacity={0.7}>
            <X size={20} color="#999" />
          </TouchableOpacity>
        )}
      </View>

      {/* Conditional Interface Engine Block */}
      {isSearching ? (
        <>
          <Text style={styles.sectionTitle}>People</Text>
          {searching ? (
            <ActivityIndicator style={{ marginTop: 30 }} color="#0095F6" />
          ) : (
            <FlatList
              data={searchResults}
              keyExtractor={item => item.uid || item.docId}
              renderItem={renderSearchResultItem} // ✅ Optimized stable render point
              ListEmptyComponent={<EmptySearchResult />}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              initialNumToRender={10}
              maxToRenderPerBatch={10}
              windowSize={5}
            />
          )}
        </>
      ) : (
        <>
          {loadingChats ? (
            <ActivityIndicator style={{ marginTop: 40 }} color="#0095F6" />
          ) : (
            <FlatList
              data={chats}
              keyExtractor={item => item.id}
              renderItem={renderChatItem} // ✅ FIX: Now properly tracks as a Component item
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={() => <Text style={styles.sectionTitle}>Messages</Text>}
              ListEmptyComponent={<EmptyChat />}
              initialNumToRender={10}
              windowSize={10}
            />
          )}
        </>
      )}
    </SafeAreaView>
  );
};

export default ChatListScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#DBDBDB',
  },
  backIcon: { fontSize: 32, color: '#000', lineHeight: 36 },
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#000', paddingStart: 12 },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F2F2F2',
    borderRadius: 10,
    marginHorizontal: 14,
    marginVertical: 10,
    paddingHorizontal: 10,
    height: 38,
  },
  searchInput: { flex: 1, fontSize: 15, color: '#262626', marginLeft: 6, paddingVertical: 0 },
  sectionTitle: {
    fontWeight: '700',
    fontSize: 15,
    color: '#000',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
});