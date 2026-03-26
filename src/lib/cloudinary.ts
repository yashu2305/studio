import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME || "dnz6tkptv",
  api_key: "6-c06pX2QQ7ak86JsC0pDGA_-GM", // Setting the provided key directly in config
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;
