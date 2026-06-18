// services/cloudinaryService.js
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from '../config/cloudinary'

export const uploadImageToCloudinary = async (imageUri) => {
  console.log('1️⃣ Uploading to Cloudinary:', imageUri)

  const formData = new FormData()
  formData.append('file', {
    uri: imageUri,
    type: 'image/jpeg',
    name: 'post.jpg',
  })
  formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET)
  formData.append('folder', 'instaclone/posts')

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
    {
      method: 'POST',
      body: formData,
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    }
  )

  const data = await response.json()

  if (data.error) {
    throw new Error(data.error.message)
  }

  console.log('2️⃣ Cloudinary URL:', data.secure_url)
  return data.secure_url // https://res.cloudinary.com/...
}