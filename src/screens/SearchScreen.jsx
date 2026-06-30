import React, { useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getAuth } from '@react-native-firebase/auth';
import { Search } from 'lucide-react-native';

import ExploreGridPost from '../components/ExploreGridPost';
import SearchAccountRow from '../components/SearchAccountRow';
import { CHIPS } from '../constants/chips';
import { useSearch } from '../hooks/useSearch'; 
import Toast from 'react-native-toast-message';
import { toggleFollowUser } from '../services/userService';

export default function InstagramSearchScreen() {
  const currentUid = getAuth().currentUser?.uid;
  
  // 🌟 UPDATE: Pull the state mutators out of your custom search hook wrapper
  const {
    input,
    setInput,
    activeChip,
    setActiveChip,
    filteredAccounts,
    setFilteredAccounts, // 👈 Needed to update follow/unfollow instantly
    loading,
    posts,
    postsLoading,
    loadingRowId,
    setLoadingRowId,     // 👈 Needed to turn the spinner on/off
    isSearching
  } = useSearch(currentUid);

  // ✅ Stable render tracking function for search account lists
  const renderAccountRow = useCallback(({ item }) => {
    return (
      <SearchAccountRow
        item={item}
        onFollowToggle={handleFollowToggle}
        loadingRowId={loadingRowId}
        currentUid={currentUid}
      />
    );
  }, [currentUid, loadingRowId, handleFollowToggle]); // 🌟 Removed handleFollowToggle dependency because its internal state logic is completely independent now

  // 🌟 FIX: Full transactional handler managing loaders and follow caches sequentially
  const handleFollowToggle = useCallback(async (targetUid) => {
    if (!targetUid) return;

    try {
      // 1. Turn ON the row loading spinner
      if (typeof setLoadingRowId === 'function') {
        setLoadingRowId(targetUid);
      }

      // 2. Fire database request
      const isNowFollowing = await toggleFollowUser(targetUid);

      // 3. Update local array clone to bypass React.memo caches and redraw immediately
      if (typeof setFilteredAccounts === 'function') {
        setFilteredAccounts((prevAccounts) =>
          prevAccounts.map((account) => {
            if (account.uid === targetUid) {
              return {
                ...account,
                followers: isNowFollowing
                  ? [...(account.followers || []), currentUid] // Add current user ID
                  : (account.followers || []).filter((id) => id !== currentUid), // Remove current user ID
              };
            }
            return account;
          })
        );
      }

      Toast.show({
        type: 'success',
        text1: isNowFollowing ? 'Followed User' : 'Unfollowed User',
        text2: isNowFollowing ? 'Added to your active feed items.' : 'Removed from your active feed items.',
        position: 'top',
      });

    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Action Aborted',
        text2: error.message || 'Could not change following status.',
        position: 'top',
      });
    } finally {
      // 4. Turn OFF the row loading spinner when request returns or errors out
      if (typeof setLoadingRowId === 'function') {
        setLoadingRowId(null);
      }
    }
  }, [currentUid, setFilteredAccounts, setLoadingRowId]);

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      {/* Search Input Bar Element Block */}
      <View style={styles.searchBar}>
        <View style={styles.searchInputWrap}>
          <Search size={20} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Search"
            placeholderTextColor="#9CA3AF"
            value={input}
            onChangeText={setInput}
            autoCorrect={false}
            autoCapitalize="none"
            textContentType="none"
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

      {!isSearching ? (
        <FlatList
          data={[]} 
          renderItem={null}
          ListHeaderComponent={
            <>
              <FlatList
                horizontal
                data={CHIPS}
                keyExtractor={item => item}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.chips}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={[styles.chip, activeChip === item && styles.chipActive]}
                    onPress={() => setActiveChip(item)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.chipText, activeChip === item && styles.chipTextActive]}>
                      {item}
                    </Text>
                  </TouchableOpacity>
                )}
              />
              {postsLoading ? (
                <ActivityIndicator size="large" color="#111827" style={styles.loaderSpacing} />
              ) : (
                <ExploreGridPost items={posts} />
              )}
            </>
          }
          showsVerticalScrollIndicator={false}
        />
      ) : (
        <FlatList
          data={filteredAccounts}
          keyExtractor={item => item.uid}
          renderItem={renderAccountRow}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={<Text style={styles.sectionLabel}>Accounts</Text>}
          ListEmptyComponent={
            loading ? (
              <ActivityIndicator size="small" color="#111827" style={styles.loaderSpacing} />
            ) : (
              <Text style={styles.emptyMsg}>No Account Found</Text>
            )
          }
          initialNumToRender={15}
          maxToRenderPerBatch={20}
          windowSize={5}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#fff' },
  searchBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingVertical: 10, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: '#E5E7EB', backgroundColor: '#fff', gap: 10 },
  searchInputWrap: { flex: 1, flexDirection: 'row', alignItems: 'center', backgroundColor: '#F3F4F6', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, gap: 8 },
  searchInput: { flex: 1, fontSize: 15, color: '#111827', padding: 0 },
  clearIcon: { fontSize: 12, color: '#9CA3AF' },
  cancelText: { fontSize: 14, color: '#6B7280' },
  chips: { paddingHorizontal: 12, paddingVertical: 10, gap: 8 },
  chip: { backgroundColor: '#F3F4F6', borderRadius: 20, paddingHorizontal: 16, paddingVertical: 6, borderWidth: StyleSheet.hairlineWidth, borderColor: '#E5E7EB', marginRight: 8 },
  chipActive: { backgroundColor: '#111827', borderColor: '#111827' },
  chipText: { fontSize: 13, color: '#6B7280' },
  chipTextActive: { color: '#fff' },
  sectionLabel: { fontSize: 15, fontWeight: '600', color: '#111827', paddingHorizontal: 12, paddingTop: 12, paddingBottom: 4 },
  emptyMsg: { fontSize: 13, color: '#9CA3AF', paddingHorizontal: 12, paddingVertical: 10 },
  loaderSpacing: { marginTop: 40 }
});