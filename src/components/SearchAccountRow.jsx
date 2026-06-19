import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Avatar from './Avatar';

export default function SearchAccountRow({ item }) {
  return (
    <TouchableOpacity style={styles.row} activeOpacity={0.7}>
      <Avatar initials={item.initial} color={item.color} size={46} />
      <View style={styles.rowInfo}>
        <Text style={styles.rowName}>{item.username}</Text>
        <Text style={styles.rowMeta}>
          {item.fullName} · {item.followers.length}
        </Text>
      </View>
      <TouchableOpacity style={styles.followBtn} activeOpacity={0.7}>
        <Text style={styles.followBtnText}>Follow</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#F3F4F6',
  },
  rowInfo: { flex: 1 },
  rowName: { fontSize: 14, fontWeight: '500', color: '#111827' },
  rowMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  followBtn: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  followBtnText: { fontSize: 13, fontWeight: '500', color: '#111827' },
});
