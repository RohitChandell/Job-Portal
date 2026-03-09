import {v2 as cloudinary} from "cloudinary";
import dotenv from "dotenv";
dotenv.config();

// Only configure if credentials are provided and not placeholders
if (process.env.CLOUD_NAME && 
    process.env.API_KEY && 
    process.env.API_SECRET &&
    process.env.CLOUD_NAME !== 'your_cloud_name' &&
    process.env.CLOUD_NAME !== 'your_actual_cloud_name' &&
    process.env.API_KEY !== 'your_api_key' &&
    process.env.API_KEY !== 'your_actual_api_key' &&
    process.env.API_SECRET !== 'your_api_secret' &&
    process.env.API_SECRET !== 'your_actual_api_secret') {
    cloudinary.config({
        cloud_name: process.env.CLOUD_NAME,
        api_key: process.env.API_KEY,
        api_secret: process.env.API_SECRET
    });
    console.log("✅ Cloudinary configured successfully");
} else {
    console.warn("⚠️  WARNING: Cloudinary credentials are not configured properly!");
    console.warn("❌ File uploads will FAIL until you add real credentials to .env");
    console.warn("\n📋 To fix this:");
    console.warn("1. Visit: https://cloudinary.com/console/settings/api");
    console.warn("2. Copy your Cloud Name, API Key, and API Secret");
    console.warn("3. Update your .env file with actual credentials:");
    console.warn("   CLOUD_NAME = your_actual_cloud_name");
    console.warn("   API_KEY = your_actual_api_key");
    console.warn("   API_SECRET = your_actual_api_secret");
    console.warn("4. Restart your server\n");
}

export default cloudinary;