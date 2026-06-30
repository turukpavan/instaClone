import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  RefreshControl, // 🌟 Imported RefreshControl
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search } from 'lucide-react-native';
import ExploreGridPost from '../components/ExploreGridPost';
import SearchAccountRow from '../components/SearchAccountRow';
import { CHIPS } from '../constants/chips';
import { useSearch } from '../hooks/useSearch'; 
import Toast from 'react-native-toast-message';
import { toggleFollowUser } from '../services/userService';
import { useAuth } from '../context/AuthContext';

export default function InstagramSearchScreen() {
    const {user} = useAuth();
  const currentUid = user?.uid;
  
  const {
    input,
    setInput,
    activeChip,
    setActiveChip,
    filteredAccounts,
    setFilteredAccounts, 
    loading,
    posts,
    postsLoading,
    loadingRowId,
    setLoadingRowId,    
    isSearching,
    refreshAllData // 🌟 Destructured your newly exported refresh method
  } = useSearch(currentUid);

  const [refreshing, setRefreshing] = useState(false);

  // 🌟 REFRESH HANDLER WITH ASYNC TRY/CATCH PROCESSING
  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      // Safely run the context-aware asynchronous call inside your try block
      await refreshAllData();
      
      Toast.show({
        type: 'success',
        text1: 'Refreshed',
        text2: 'Content updated successfully.',
        position: 'top',
        visibilityTime: 1500,
      });
    } catch (error) {
      console.error('Refresh workflow broke down:', error);
      Toast.show({
        type: 'error',
        text1: 'Refresh Failed',
        text2: 'Could not update current feed data.',
        position: 'top',
      });
    } finally {
      setRefreshing(false);
    }
  }, [refreshAllData]);

  const handleFollowToggle = useCallback(async (targetUid) => {
    if (!targetUid) return;

    try {
      if (typeof setLoadingRowId === 'function') {
        setLoadingRowId(targetUid);
      }

      const isNowFollowing = await toggleFollowUser(targetUid);

      if (typeof setFilteredAccounts === 'function') {
        setFilteredAccounts((prevAccounts) =>
          prevAccounts.map((account) => {
            if (account.uid === targetUid) {
              return {
                ...account,
                followers: isNowFollowing
                  ? [...(account.followers || []), currentUid] 
                  : (account.followers || []).filter((id) => id !== currentUid), 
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
      if (typeof setLoadingRowId === 'function') {
        setLoadingRowId(null);
      }
    }
  }, [currentUid, setFilteredAccounts, setLoadingRowId]);

  const renderAccountRow = useCallback(({ item }) => {
    return (
      <SearchAccountRow
        item={item}
        onFollowToggle={handleFollowToggle}
        loadingRowId={loadingRowId}
        currentUid={currentUid}
      />
    );
  }, [currentUid, loadingRowId, handleFollowToggle]); 

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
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
          // 🌟 Added refresh controller down here on primary Explore list
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#111827']}
              tintColor="#111827"
            />
          }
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
          // 🌟 Added duplicate refresh control mapping for Search Results layout
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={['#111827']}
              tintColor="#111827"
            />
          }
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