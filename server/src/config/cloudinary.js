import { v2 as cloudinary } from 'cloudinary';
import { env } from './env.js';

const configured = Object.values(env.cloudinary).every(Boolean);
if (configured) cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
  secure: true,
});

export function uploadImage(buffer, folder) {
  if (!configured) throw Object.assign(new Error('Image uploads are not configured.'), { status: 503, code: 'UPLOAD_UNAVAILABLE' });
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream({ folder: `chef-query/${folder}`, resource_type: 'image' }, (error, result) => {
      if (error) return reject(error);
      resolve(result);
    });
    stream.end(buffer);
  });
}

