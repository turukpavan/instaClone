// config/cloudinary.js
import { Cloudinary } from '@cloudinary/url-gen'

export const cloudinary = new Cloudinary({
  cloud: {
    cloudName: 'dp64jxn0h', // from Cloudinary dashboard
  },
})

export const CLOUDINARY_UPLOAD_PRESET = 'instaclone_preset' // unsigned preset
export const CLOUDINARY_CLOUD_NAME = 'dp64jxn0h'