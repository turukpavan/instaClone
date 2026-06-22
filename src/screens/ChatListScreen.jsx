import React, { useState, useEffect } from 'react';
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
import Toast from 'react-native-toast-message'; // Import Toast utility
import { subscribeToEnrichedChats } from '../services/chatService';
import { searchUsers } from '../services/userService';

// New Component Imports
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

  // ── 1. Real-time chat list ─────────────────────────────────
  useEffect(() => {
    if (!myUid) return;

    // Passing success and error callbacks to the subscription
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

  // ── 2. Search users ────────────────────────────────────────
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

  // ── Navigate to ChatRoom ───────────────────────────────────
  const goToChat = user => {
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
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      {/* ── Header ── */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backIcon}>‹</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>
          {getAuth().currentUser?.displayName || 'Messages'}
        </Text>
       
      </View>

      {/* ── Search Bar ── */}
      <View style={styles.searchWrapper}>
        <Search size={25} />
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
          <TouchableOpacity onPress={() => setSearch('')}>
            <X size={20} />
          </TouchableOpacity>
        )}
      </View>

      {/* ── Content ── */}
      {isSearching ? (
        <>
          <Text style={styles.sectionTitle}>People</Text>
          {searching ? (
            <ActivityIndicator style={{ marginTop: 30 }} color="#0095F6" />
          ) : (
            // shows after search # searchlist
            <FlatList
              data={searchResults}
              keyExtractor={item => item.uid || item.docId}
              renderItem={({ item }) => (
                <SearchResult
                  item={item}
                  onPressMessage={userData => {
                    setSearch('');
                    goToChat(userData);
                  }}
                />
              )}
              ListEmptyComponent={<EmptySearchResult />}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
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
              renderItem={({ item }) => ChatItem({ item, goToChat })}
              showsVerticalScrollIndicator={false}
              ListHeaderComponent={() => (
                <Text style={styles.sectionTitle}>Messages</Text>
              )}
              ListEmptyComponent={<EmptyChat />}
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
  headerTitle: { fontSize: 18, fontWeight: '700', color: '#000',paddingStart :'20' },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
  headerIcon: { fontSize: 22 },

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
  searchIconText: { fontSize: 15, marginRight: 6 },
  searchInput: { flex: 1, fontSize: 15, color: '#262626' },
  clearSearch: { fontSize: 14, color: '#999', paddingHorizontal: 4 },

  notesSection: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingBottom: 8,
  },
  notesTitle: { fontWeight: '700', fontSize: 15, color: '#000' },
  notesLink: { fontSize: 14, color: '#0095F6', fontWeight: '600' },

  sectionTitle: {
    fontWeight: '700',
    fontSize: 15,
    color: '#000',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },

  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  avatarWrap: { position: 'relative', marginRight: 12 },
  avatarRing: {
    width: 58,
    height: 58,
    borderRadius: 29,
    borderWidth: 2,
    borderColor: 'transparent',
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarRingActive: { borderColor: '#C13584' },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#00C851',
    borderWidth: 2,
    borderColor: '#fff',
  },

  chatInfo: { flex: 1 },
  chatUsername: { fontSize: 14, color: '#262626', marginBottom: 3 },
  chatUsernameBold: { fontWeight: '700' },
  lastMessage: { fontSize: 13, color: '#8E8E8E' },
  lastMessageBold: { color: '#262626', fontWeight: '600' },

  chatRight: { alignItems: 'flex-end' },
  timeText: { fontSize: 12, color: '#8E8E8E', marginBottom: 4 },
  unreadBadge: {
    backgroundColor: '#0095F6',
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  unreadText: { color: '#fff', fontSize: 11, fontWeight: '700' },
});