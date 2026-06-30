// 🌟 Import individual modular functions directly from the firestore subpath
import { 
  getFirestore, 
  collection, 
  doc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy 
} from '@react-native-firebase/firestore';
import { useEffect, useState } from "react";
import Toast from "react-native-toast-message";

export function useStoryData(userId) {
  const [stories, setStories] = useState([]);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!userId) return;

    const fetchData = async () => {
      try {
        setLoading(true);
        const db = getFirestore();

        // 🟢 Fully modular document retrieval
        const userDocRef = doc(db, 'users', userId);
        const userDoc = await getDoc(userDocRef);
        
        if (userDoc.exists()) {
          setUser(userDoc.data());
        }

        // 🟢 Fully modular functional query parameters
        const q = query(
          collection(db, 'stories'),
          where('userId', '==', userId),
          orderBy('createdAt', 'asc')
        );
        
        const snapshot = await getDocs(q);
        const storyData = snapshot.docs.map(doc => ({ 
          id: doc.id, 
          ...doc.data() 
        }));
        
        setStories(storyData);
      } catch (e) {
        console.error("Failed to load story context:", e);
        
        Toast.show({
          type: "error",
          text1: "Error",
          text2: "Could not load story feed.",
          position: "top",
          visibilityTime: 2500,
        });
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [userId]);

  return { stories, user, loading };
}