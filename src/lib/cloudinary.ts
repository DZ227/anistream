import { v2 as cloudinary } from 'cloudinary'

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

export async function uploadImage(
  file: string,
  folder: 'posters' | 'banners' | 'thumbnails' | 'avatars'
): Promise<string> {
  const result = await cloudinary.uploader.upload(file, {
    folder: `anistream/${folder}`,
    transformation: folder === 'posters'
      ? [{ width: 400, height: 600, crop: 'fill', quality: 'auto' }]
      : folder === 'banners'
      ? [{ width: 1280, height: 720, crop: 'fill', quality: 'auto' }]
      : [{ width: 320, height: 180, crop: 'fill', quality: 'auto' }],
  })
  return result.secure_url
}

export async function deleteImage(publicId: string): Promise<void> {
  await cloudinary.uploader.destroy(publicId)
}