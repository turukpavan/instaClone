// src/components/FeedHeader.jsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { Plus, Heart } from 'lucide-react-native';
import { useNavigation } from '@react-navigation/native';
const FeedHeader = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => navigation.navigate('CreatePost')}>
          <Plus size={30} />
       </TouchableOpacity>

      <Text style={styles.headerLogo}>Instagram</Text>

      <View style={styles.headerRight}>
        <TouchableOpacity>
          <Text style={styles.headerIcon}>
            <Heart size={30}/>
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FeedHeader;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 0.5,
    borderBottomColor: '#DBDBDB',
    backgroundColor: '#fff',
  },
  headerLogo: {
    fontSize: 28,
    fontFamily: Platform.OS === 'ios' ? 'Billabong' : 'serif',
    fontWeight: '400',
    letterSpacing: 1,
    color: '#000',
  },
  headerIcon: { fontSize: 40 },
  headerRight: { flexDirection: 'row', alignItems: 'center' },
});
