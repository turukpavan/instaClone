import { Alert, PermissionsAndroid, Platform } from "react-native";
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
        if (res.didCancel || res.errorCode) return;
        setImageUri(res.assets?.[0]?.uri ?? null);
      }
    );
  };

  const pickFromCamera = async () => {
    if (Platform.OS === "android") {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: "Camera Permission",
            message: "App needs camera access to take pictures.",
            buttonPositive: "OK",
            buttonNegative: "Cancel",
          }
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Toast.show({
            type: "error",
            text1: "Permission Denied",
            text2: "Camera access is required.",
          });
          return;
        }
      } catch {
        Toast.show({
          type: "error",
          text1: "System Error",
          text2: "Failed to request permissions.",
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
        if (res.didCancel || res.errorCode) return;
        setImageUri(res.assets?.[0]?.uri ?? null);
      }
    );
  };

  const showPickerOptions = () => {
    Alert.alert("Add photo", "", [
      { text: "Camera", onPress: pickFromCamera },
      { text: "Photo Library", onPress: pickFromGallery },
      { text: "Cancel", style: "cancel" },
    ]);
  };

  return {
    pickFromGallery,
    pickFromCamera,
    showPickerOptions,
  };
};

export default useImagePicker;