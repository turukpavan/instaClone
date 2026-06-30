import { Search } from 'lucide-react-native';
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const EmptySearchResults = () => (
  <View style={styles.emptyWrap}>
    <Text style={styles.emptyIcon}><Search />
</Text>
    <Text style={styles.emptyTitle}>No users found</Text>
    <Text style={styles.emptySubtitle}>Try a different username.</Text>
  </View>
);

export default EmptySearchResults;

const styles = StyleSheet.create({
  emptyWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    paddingHorizontal: 40,
  },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#262626',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#8E8E8E',
    textAlign: 'center',
    lineHeight: 20,
  },
});
