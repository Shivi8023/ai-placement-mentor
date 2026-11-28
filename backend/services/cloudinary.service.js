import fs from "fs";
import cloudinary from "../config/cloudinary.js";
import { ApiError } from "../utils/ApiError.js";

const uploadOnCloudinary = async (localFilePath, folder = "ai_placement_mentor") => {
  try {
    if (!localFilePath) return null;

    // resource_type: "auto" se image aur video dono automatically detect hote hain
    const response = await cloudinary.uploader.upload(localFilePath, {
      folder,
      resource_type: "auto",
    });

    // Upload successful hone ke baad local temp file delete karein
    if (fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }

    return {
      url: response.secure_url,
      publicId: response.public_id,
      duration: response.duration ? Math.round(response.duration) : 0,
    };
  } catch (error) {
    // Agar upload fail ho jaye toh bhi local temp file clean karein
    if (localFilePath && fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath);
    }
    throw new ApiError(500, `Cloudinary upload failed: ${error.message}`);
  }
};

export { uploadOnCloudinary };
