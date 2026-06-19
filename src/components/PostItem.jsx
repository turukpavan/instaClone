// src/components/PostItem.jsx
import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import Avatar from './Avatar';
import { MessageCircle,Heart,Send, Bookmark } from 'lucide-react-native';
const PostItem = ({ item, onLike, onSave }) => (
  <View style={styles.postContainer}>
    {/* Post Header */}
    <View style={styles.postHeader}>
      <View style={styles.postHeaderLeft}>
        <View style={styles.postAvatar}>
          <Avatar uri={item.profilePicture} initials={item.initial}/>
        </View>
        <View>
          <Text style={styles.postUsername}>{item.username}</Text>
          <Text style={styles.postLocation}>
            {item.location ? item.location : 'Mumbai, India'}
          </Text>
        </View>
      </View>
      <TouchableOpacity>
        <Text style={styles.moreIcon}>•••</Text>
      </TouchableOpacity>
    </View>

    {/* Post Image */}
    <TouchableOpacity activeOpacity={0.9} onPress={() => onLike(item.id)}>
      <Image source={{ uri: item.imageUrl }} style={styles.postImage} />
    </TouchableOpacity>

    {/* Action Buttons */}
    <View style={styles.postActions}>
      <View style={styles.postActionsLeft}>
        <TouchableOpacity
          onPress={() => onLike(item.id)}
          style={styles.actionBtn}
        >
          <Heart size={30}/>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <MessageCircle size={30}/>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <Send size={30}/>
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={() => onSave(item.id)}>
          <Bookmark size={30}/>
      </TouchableOpacity>
    </View>

    {/* Likes Count & Meta */}
    <View style={styles.postMeta}>
      <Text style={styles.likesText}>{item.likes} likes</Text>
      <Text style={styles.captionText}>
        <Text style={styles.captionUsername}>{item.username} </Text>
        {item.caption}
      </Text>
      <TouchableOpacity>
        <Text style={styles.viewComments}>View all comments</Text>
      </TouchableOpacity>
      <Text style={styles.timeText}>{item.time}</Text>
    </View>
  </View>
);

export default PostItem;

const styles = StyleSheet.create({
  postContainer: { marginBottom: 8, backgroundColor: '#fff' },
  postHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  postHeaderLeft: { flexDirection: 'row', alignItems: 'center' },
  postAvatar: { width: 36, height: 36, borderRadius: 18, marginRight: 20, alignItems:'center', justifyContent:'center' },
  postUsername: { fontWeight: '600', fontSize: 13, color: '#262626' },
  postLocation: { fontSize: 11, color: '#8E8E8E' },
  moreIcon: { fontSize: 16, color: '#262626', letterSpacing: 1 },
  postImage: { width: '100%', aspectRatio: 1 },
  postActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  postActionsLeft: { flexDirection: 'row', alignItems: 'center' },
  actionBtn: { marginRight: 14 },
  actionIcon: { fontSize: 24 },
  postMeta: { paddingHorizontal: 12, paddingBottom: 12 },
  likesText: {
    fontWeight: '700',
    fontSize: 13,
    color: '#262626',
    marginBottom: 4,
  },
  captionText: { fontSize: 13, color: '#262626', marginBottom: 4 },
  captionUsername: { fontWeight: '700' },
  viewComments: { fontSize: 13, color: '#8E8E8E', marginBottom: 2 },
  timeText: {
    fontSize: 10,
    color: '#8E8E8E',
    textTransform: 'uppercase',
    marginTop: 2,
  },
});
