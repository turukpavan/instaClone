import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  Animated,
  PermissionsAndroid,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { createPost } from '../services/postService';
import firestore from '@react-native-firebase/firestore';
import { getAuth } from '@react-native-firebase/auth';

// Shared UI Elements
import Icon from '../components/Icons';
import HashtagPill from '../components/HashtagPill';
import CreatePostHeader from '../components/CreatePostHeader';
import ImageMediaPicker from '../components/ImageMediaPicker';

export default function CreatePostScreen({ navigation }) {
  const [imageUri, setImageUri] = useState(null);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [uploading, setUploading] = useState(false);
  const progressAnim = useRef(new Animated.Value(0)).current;

  // ── Derived Data Processing ────────────────────────────────────────────────
  const hashtags = caption.match(/#\w+/g)?.map(h => h.slice(1)) ?? [];
  const canPost = !!imageUri && caption.trim().length > 0 && !uploading;

  // ── Image Utilities ────────────────────────────────────────────────────────
  const pickFromGallery = () => {
    launchImageLibrary(
      { mediaType: 'photo', quality: 0.9, selectionLimit: 1 },
      res => {
        if (res.didCancel || res.errorCode) return;
        setImageUri(res.assets?.[0]?.uri ?? null);
      },
    );
  };

  const pickFromCamera = async () => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Camera Permission',
            message: 'Instagram needs access to your camera to take pictures.',
            buttonPositive: 'OK',
            buttonNegative: 'Cancel',
          },
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            'Permission Denied',
            'Camera access is required to take photos.',
          );
          return;
        }
      } catch (err) {
        console.warn('Permission error: ', err);
        return;
      }
    }

    launchCamera(
      { mediaType: 'photo', quality: 0.9, saveToPhotos: false },
      res => {
        if (res.didCancel || res.errorCode) return;
        setImageUri(res.assets?.[0]?.uri ?? null);
      },
    );
  };

  const showPickerOptions = () =>
    Alert.alert('Add photo', '', [
      { text: 'Camera', onPress: pickFromCamera },
      { text: 'Photo Library', onPress: pickFromGallery },
      { text: 'Cancel', style: 'cancel' },
    ]);

  // ── Form Submission Execution ──────────────────────────────────────────────
  const handleShare = async () => {
    if (!canPost) return;
    try {
      setUploading(true);
      Animated.timing(progressAnim, {
        toValue: 0.9,
        duration: 4000,
        useNativeDriver: false,
      }).start(); // <-- Fixed syntax error here: changed ) to }

      await createPost(imageUri, caption, location);

      const uid = getAuth().currentUser?.uid;
      await firestore()
        .collection('users')
        .doc(uid)
        .update({
          postsCount: firestore.FieldValue.increment(1),
        });

      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: false,
      }).start(() => {
        // <-- Fixed syntax error here: changed ) to }
        setUploading(false);
        navigation?.goBack?.();
      });
    } catch (err) {
      setUploading(false);
      progressAnim.setValue(0);
      Alert.alert('Failed to post', err?.message ?? 'Something went wrong.');
    }
  };

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />

      <CreatePostHeader
        onBack={() => navigation?.goBack?.()}
        onShare={handleShare}
        canPost={canPost}
        uploading={uploading}
      />

      {uploading && (
        <View style={styles.progressTrack}>
          <Animated.View
            style={[styles.progressFill, { width: progressWidth }]}
          />
        </View>
      )}

      <ScrollView
        contentContainerStyle={styles.scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <ImageMediaPicker
          imageUri={imageUri}
          onPress={showPickerOptions}
          disabled={uploading}
        />

        <View style={styles.captionRow}>
          <TextInput
            style={styles.captionInput}
            placeholder="Write a caption…"
            placeholderTextColor="#AEAEB2"
            multiline
            maxLength={2200}
            value={caption}
            onChangeText={setCaption}
            editable={!uploading}
            textAlignVertical="top"
          />
          <Text style={styles.charCount}>{caption.length}/2200</Text>
        </View>

        {hashtags.length > 0 && (
          <View style={styles.pillRow}>
            {hashtags.map((tag, i) => (
              <HashtagPill key={`${tag}-${i}`} tag={tag} />
            ))}
          </View>
        )}

        <View style={styles.divider} />

        <View style={styles.metaRow}>
          <Icon name="location" size={18} color="#3897F0" />
          <TextInput
            style={styles.metaInput}
            placeholder="Add location"
            placeholderTextColor="#AEAEB2"
            value={location}
            onChangeText={setLocation}
            editable={!uploading}
            returnKeyType="done"
          />
          <Icon name="chevron" size={20} color="#C7C7CC" />
        </View>

        <View style={styles.divider} />

        <TouchableOpacity style={styles.metaRow} disabled={uploading}>
          <Icon name="tag" size={18} color="#3897F0" />
          <Text style={styles.metaLabel}>Tag people</Text>
          <Icon name="chevron" size={20} color="#C7C7CC" />
        </TouchableOpacity>

        <View style={styles.divider} />

        <TouchableOpacity
          style={[styles.shareFullBtn, !canPost && styles.shareFullBtnDisabled]}
          onPress={handleShare}
          disabled={!canPost}
          activeOpacity={0.8}
        >
          {uploading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.shareFullBtnText}>Share</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const IG_BLUE = '#3897F0';

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#fff',
  },
  progressTrack: {
    height: 2,
    backgroundColor: '#E5E5EA',
  },
  progressFill: {
    height: 2,
    backgroundColor: IG_BLUE,
  },
  scroll: {
    paddingBottom: 48,
  },
  captionRow: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  captionInput: {
    fontSize: 15,
    color: '#000',
    minHeight: 80,
    lineHeight: 22,
  },
  charCount: {
    fontSize: 11,
    color: '#AEAEB2',
    textAlign: 'right',
    marginTop: 4,
  },
  pillRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 6,
    paddingBottom: 12,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: '#DBDBDB',
    marginHorizontal: 0,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
  },
  metaInput: {
    flex: 1,
    fontSize: 15,
    color: '#000',
  },
  metaLabel: {
    flex: 1,
    fontSize: 15,
    color: '#3A3A3C',
  },
  shareFullBtn: {
    marginHorizontal: 16,
    marginTop: 28,
    backgroundColor: IG_BLUE,
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  shareFullBtnDisabled: {
    backgroundColor: '#A8D4FB',
  },
  shareFullBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
