// services/cloudinaryService.js
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from '../config/cloudinary'



const getMimeType = uri => {
  const extension = uri.split('.').pop()?.toLowerCase() || '';
  switch (extension) {
    case 'png':
      return 'image/png';
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'gif':
      return 'image/gif';
    case 'heic':
      return 'image/heic';
    case 'webp':
      return 'image/webp';
    default:
      return 'image/jpeg';
  }
};

export const uploadImageToCloudinary = async (imageUri, uploadName) => {
  const uploadUrl = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`;
  const formData = new FormData();
  formData.append('file', {
    uri: imageUri,
    type: getMimeType(imageUri),
    name: uploadName, // Cloudinary reads the mime-type stream, so this can just be the base name
  });
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
  formData.append('public_id', uploadName); // 💡 Cloudinary automatically appends the extension to the public_id
  formData.append('folder', 'instaclone/posts');

  const response = await fetch(uploadUrl, {
    method: 'POST',
    body: formData,
  });

  const result = await response.json();
  if (!response.ok) {
    const message = result.error?.message || 'Cloudinary upload failed';
    throw new Error(message);
  }

  return result.secure_url || result.url;
};