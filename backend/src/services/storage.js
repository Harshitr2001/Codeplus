import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { v2 as cloudinary } from 'cloudinary';
import { config } from '../config.js';
import { ApiError } from '../utils/ApiError.js';
import { signVideoToken } from '../utils/tokens.js';

export const localPublicDirectory = path.join(
  config.storage.directory,
  'public'
);
// Never served as static files: lecture videos go through the access check in the course routes.
export const localPrivateDirectory = path.join(
  config.storage.directory,
  'private'
);

const saveLocally = async (file, directory) => {
  const name = `${crypto.randomUUID()}.${file.extension}`;
  await fs.mkdir(directory, { recursive: true });
  await fs.copyFile(file.path, path.join(directory, name));
  return name;
};

const localStorage = {
  async saveImage(file) {
    const name = await saveLocally(file, localPublicDirectory);
    return { public_id: name, url: `/uploads/${name}` };
  },
  async saveVideo(file) {
    const name = await saveLocally(file, localPrivateDirectory);
    return { public_id: name, delivery: 'local' };
  },
  removeImage: image =>
    fs.rm(path.join(localPublicDirectory, image.public_id), { force: true }),
  removeVideo: video =>
    fs.rm(path.join(localPrivateDirectory, video.public_id), { force: true }),
};

const upload = async (file, options) => {
  try {
    return await cloudinary.uploader.upload(file.path, options);
  } catch (error) {
    console.error('Cloudinary upload failed', error);
    throw new ApiError(502, 'The file could not be stored. Please try again.');
  }
};

const cloudStorage = {
  async saveImage(file) {
    const result = await upload(file, { resource_type: 'image' });
    return { public_id: result.public_id, url: result.secure_url };
  },
  async saveVideo(file) {
    const result = await upload(file, {
      resource_type: 'video',
      type: 'authenticated',
    });
    return { public_id: result.public_id, delivery: 'authenticated' };
  },
  removeImage: image => cloudinary.uploader.destroy(image.public_id),
  removeVideo: video =>
    cloudinary.uploader.destroy(video.public_id, {
      resource_type: 'video',
      type: video.delivery,
    }),
};

if (config.storage.mode === 'cloudinary') {
  cloudinary.config({
    cloud_name: config.storage.cloudName,
    api_key: config.storage.apiKey,
    api_secret: config.storage.apiSecret,
  });
}

const storage =
  config.storage.mode === 'cloudinary' ? cloudStorage : localStorage;

export const { saveImage, saveVideo } = storage;

/** A file left behind is harmless, so a failed delete is logged and does not fail the request. */
const removeQuietly = async remove => {
  try {
    await remove();
  } catch (error) {
    console.error('A stored file could not be deleted', error);
  }
};

export const removeImage = async image => {
  if (image?.public_id) await removeQuietly(() => storage.removeImage(image));
};

export const removeVideo = video =>
  removeQuietly(() => storage.removeVideo(video));

/** Builds the address a user who passed the access check can play the lecture from. */
export const getVideoUrl = (course, lecture, user) => {
  const { public_id: publicId, delivery, url } = lecture.video;

  if (delivery === 'local') {
    return `/api/course/${course._id}/lecture/${lecture._id}/video?token=${signVideoToken(user, lecture)}`;
  }
  if (delivery === 'authenticated') {
    return cloudinary.url(publicId, {
      resource_type: 'video',
      type: 'authenticated',
      format: 'mp4',
      secure: true,
      sign_url: true,
    });
  }
  return url;
};
