import React, { useEffect, useState } from "react";
import {
  View,
  Image,
  StyleSheet,
  TouchableOpacity,
  Text,
} from "react-native";

import {
  collection,
  getDocs,
  getFirestore,
  query,
  where,
  orderBy,
} from "@react-native-firebase/firestore";

const db = getFirestore();

const ShowStoriesScreen = ({ route }) => {
  const { userId, isOwner, showPickerOptions } = route.params;

  const [stories, setStories] = useState([]);
  const [currentIndex] = useState(0);

 useEffect(() => {
  const fetchStories = async () => {
    const q = query(
      collection(db, "stories"),
      where("userId", "==", userId),
      orderBy("createdAt", "asc")
    );

    const snapshot = await getDocs(q);

    const data = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    }));

    setStories(data);
  };

  fetchStories();
}, [userId]);

  if (!stories.length) return null;

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: stories[currentIndex].imageUrl }}
        style={styles.storyImage}
      />

      {isOwner && (
        <TouchableOpacity
          style={styles.addBtn}
          onPress={showPickerOptions}
        >
          <Text style={styles.addText}>+ Add Story</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default ShowStoriesScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },
  storyImage: {
    flex: 1,
    resizeMode: "cover",
  },
  addBtn: {
    position: "absolute",
    bottom: 40,
    right: 20,
    backgroundColor: "#fff",
    padding: 10,
    borderRadius: 20,
  },
  addText: {
    fontWeight: "bold",
  },
});