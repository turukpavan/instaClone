import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from 'react-native';
import Icon from './Icon';

const CreatePostHeader = ({ onBack, onShare, canPost, uploading }) => {
  return (
    <View style={styles.header}>
      <TouchableOpacity
        onPress={onBack}
        hitSlop={{ top: 10, left: 10, bottom: 10, right: 10 }}
        disabled={uploading}
      >
        <Icon name="close" size={20} color="#000" />
      </TouchableOpacity>

      <Text style={styles.headerTitle}>New post</Text>

      <TouchableOpacity
        onPress={onShare}
        disabled={!canPost}
        style={[styles.shareBtn, !canPost && styles.shareBtnDisabled]}
      >
        <Text
          style={[styles.shareBtnText, !canPost && styles.shareBtnTextDisabled]}
        >
          Share
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default CreatePostHeader;

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: Platform.OS === 'ios' ? 54 : 12,
    paddingBottom: 12,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: '#DBDBDB',
    backgroundColor: '#fff',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#000',
    letterSpacing: 0.2,
  },
  shareBtn: {
    paddingHorizontal: 4,
  },
  shareBtnDisabled: {
    opacity: 0.35,
  },
  shareBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#3897F0',
  },
  shareBtnTextDisabled: {
    color: '#3897F0',
  },
});
