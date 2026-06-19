import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const HashtagPill = ({ tag }) => (
  <View style={styles.pill}>
    <Text style={styles.pillText}>#{tag}</Text>
  </View>
);

export default HashtagPill;

const styles = StyleSheet.create({
  pill: {
    backgroundColor: '#EBF5FF',
    borderRadius: 20,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  pillText: {
    fontSize: 13,
    color: '#3897F0',
    fontWeight: '500',
  },
});
