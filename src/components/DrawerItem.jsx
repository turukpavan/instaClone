import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

export default function DrawerItem({ icon: Icon, label, onPress }) {
  return (
    <TouchableOpacity style={styles.drawerItem} onPress={onPress}>
      <Icon size={22} color="#000" strokeWidth={2} />
      <Text style={styles.drawerLabel}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  drawerItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 15,
  },
  drawerLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: '#000',
  },
});