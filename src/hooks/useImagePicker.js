// hooks/useImagePicker.js
import { PermissionsAndroid, Platform } from "react-native";
import { launchCamera, launchImageLibrary } from "react-native-image-picker";
import Toast from "react-native-toast-message";

const useImagePicker = (setImageUri) => {
  
  const pickFromGallery = () => {
    launchImageLibrary(
      {
        mediaType: "photo",
        quality: 0.9,
        selectionLimit: 1,
      },
      (res) => {
        if (res.didCancel) return;
        if (res.errorCode) {
          Toast.show({
            type: "error",
            text1: "Gallery Error",
            text2: "Could not open your photo library.",
          });
          return;
        }
        setImageUri(res.assets?.[0]?.uri ?? null);
      }
    );
  };

  const pickFromCamera = async () => {
    if (Platform.OS === "android") {
      try {
        // Simple permission request without the nested layout rationale object to prevent crashes
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Toast.show({
            type: "error",
            text1: "Permission Denied",
            text2: "Camera access is required to take photos.",
          });
          return;
        }
      } catch {
        Toast.show({
          type: "error",
          text1: "System Error",
          text2: "Failed to verify camera permission status.",
        });
        return;
      }
    }

    launchCamera(
      {
        mediaType: "photo",
        quality: 0.9,
        saveToPhotos: false,
      },
      (res) => {
        if (res.didCancel) return;
        if (res.errorCode) {
          Toast.show({
            type: "error",
            text1: "Camera Error",
            text2: "Could not access the camera hardware.",
          });
          return;
        }
        setImageUri(res.assets?.[0]?.uri ?? null);
      }
    );
  };

  return {
    pickFromGallery,
    pickFromCamera,
  };
};

export default useImagePicker;