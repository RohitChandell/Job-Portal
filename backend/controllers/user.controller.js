import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";

export const register = async (req, res) => {
    try {
        const { fullName, email, phoneNumber, password, role } = req.body;
         
        if (!fullName || !email || !phoneNumber || !password || !role) {
            return res.status(400).json({
                message: "Something is missing",
                success: false
            });
        };
        const file = req.file;
        let cloudResponse = null;
        if(file) {
            try {
                const fileUri = getDataUri(file);
                cloudResponse = await cloudinary.uploader.upload(fileUri.content);
            } catch (uploadError) {
                console.log("Cloudinary upload error:", uploadError.message);
                // Continue without upload if Cloudinary fails
            }
        }

        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({
                message: 'User already exist with this email.',
                success: false,
            })
        }
        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            fullName,
            email,
            phoneNumber,
            password: hashedPassword,
            role,
            profile:{
                profilePicture: cloudResponse ? cloudResponse.secure_url : null,
            }
        });

        return res.status(201).json({
            message: "Account created successfully.",
            success: true
        });
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message || "Register failed",
            success: false
        });
    }
}
export const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;
        
        if (!email || !password || !role) {
            return res.status(400).json({
                message: "Something is missing",
                success: false
            });
        };
        let user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            })
        }
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            })
        };
       
        if (role !== user.role) {
            return res.status(400).json({
                message: "Account doesn't exist with current role.",
                success: false
            })
        };

        const tokenData = {
            userId: user._id
        }
        const token = await jwt.sign(tokenData, process.env.SECRET_KEY, { expiresIn: '1d' });

        user = {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        }

        return res.status(200).cookie("token", token, { maxAge: 1 * 24 * 60 * 60 * 1000, httpsOnly: true, sameSite: 'strict' }).json({
            message: `Welcome back ${user.fullName}`,
            user,
            success: true
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message || "Login failed",
            success: false
        });
    }
}
export const logout = async (req, res) => {
    try {
        return res.status(200).cookie("token", "", { maxAge: 0 }).json({
            message: "Logged out successfully.",
            success: true
        })
    } catch (error) {
        console.log(error);
        return res.status(500).json({
            message: error.message || "Logout failed",
            success: false
        });
    }
}
export const updateProfile = async (req, res) => {
    try {
        console.log("\n" + "=".repeat(60));
        console.log("UPDATE PROFILE REQUEST");
        console.log("=".repeat(60));
        
        const { fullName, email, phoneNumber, bio, skills } = req.body;
        const file = req.file;
        const userId = req.id;
        
        console.log("✓ User ID:", userId);
        console.log("✓ File received:", file ? "YES ✅" : "NO ❌");
        
        if (file) {
            console.log("  - File name:", file.originalname);
            console.log("  - File size:", file.size, "bytes");
            console.log("  - File buffer exists:", file.buffer ? "YES ✅" : "NO ❌");
        }
        
        let user = await User.findById(userId);
        if (!user) {
            console.log("✗ USER NOT FOUND");
            return res.status(400).json({
                message: "User not found.",
                success: false
            })
        }
        console.log("✓ User found in DB");

        // cloudinary upload (only if a file was provided)
        if (file && file.buffer && file.buffer.length > 0) {
            try {
                console.log("\n📤 Uploading to Cloudinary...");
                
                // Check if Cloudinary is properly configured
                if (!process.env.CLOUD_NAME || !process.env.API_KEY || !process.env.API_SECRET ||
                    process.env.CLOUD_NAME === 'your_cloud_name' || 
                    process.env.CLOUD_NAME === 'your_actual_cloud_name' ||
                    process.env.API_KEY === 'your_api_key' || 
                    process.env.API_KEY === 'your_actual_api_key') {
                    console.log("❌ CLOUDINARY NOT CONFIGURED");
                    return res.status(500).json({
                        message: "Cloudinary is not configured. Please add valid credentials to .env file (CLOUD_NAME, API_KEY, API_SECRET)",
                        success: false
                    });
                }
                
                const fileUri = getDataUri(file);
                console.log("✓ DataURI created:", fileUri ? "YES ✅" : "NO ❌");
                
                if (fileUri && fileUri.content) {
                    console.log("  Uploading with resource_type: auto");
                    
                    const cloudResponse = await cloudinary.uploader.upload(fileUri.content, {
                        resource_type: "auto"
                    });
                    console.log("✅ CLOUDINARY UPLOAD SUCCESS");
                    console.log("  Secure URL:", cloudResponse.secure_url);
                    
                    // Use the secure_url directly - Cloudinary serves PDFs with correct headers
                    user.profile.resume = cloudResponse.secure_url;
                    user.profile.resumeOriginalName = file.originalname;
                    console.log("✓ Resume URL saved");
                    console.log("✓ Resume data set in user object");
                } else {
                    console.log("❌ DataURI content not found");
                }
            } catch (uploadError) {
                console.log("❌ CLOUDINARY UPLOAD FAILED");
                console.log("   Error:", uploadError.message);
                return res.status(500).json({
                    message: "Failed to upload resume: " + uploadError.message,
                    success: false
                });
            }
        } else {
            console.log("⚠️  File not ready for upload");
            if (file) {
                console.log("   Buffer size:", file.buffer?.length || 0);
            }
        }

        // updating data
        console.log("\n📝 Updating user data...");
        if(fullName) user.fullName = fullName;
        if(email) user.email = email;
        if(phoneNumber) user.phoneNumber = phoneNumber;
        if(bio) user.profile.bio = bio;
        if(skills){
            const skillsArray = skills.split(",").map(skill => skill.trim()).filter(skill => skill);
            user.profile.skills = skillsArray;
        }

        console.log("💾 Saving to database...");
        await user.save();
        console.log("✅ User saved");

        // Build response
        const responseUser = {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: {
                bio: user.profile.bio,
                skills: user.profile.skills,
                resume: user.profile.resume,
                resumeOriginalName: user.profile.resumeOriginalName,
                company: user.profile.company,
                profilePicture: user.profile.profilePicture
            }
        }

        console.log("📤 RESPONSE BEING SENT:");
        console.log("   Resume in response:", responseUser.profile.resume || "EMPTY");
        console.log("   Resume name in response:", responseUser.profile.resumeOriginalName || "EMPTY");
        console.log("=".repeat(60) + "\n");

        return res.status(200).json({
            message:"Profile updated successfully.",
            user: responseUser,
            success:true
        })
    } catch (error) {
        console.log("❌ ERROR:", error.message);
        console.log("=".repeat(60) + "\n");
        return res.status(500).json({
            message: error.message || "Profile update failed",
            success: false
        });
    }
}

export const getCurrentUser = async (req, res) => {
    try {
        const userId = req.id;
        console.log("\n" + "=".repeat(60));
        console.log("GET CURRENT USER REQUEST");
        console.log("User ID:", userId);
        
        let user = await User.findById(userId);
        if (!user) {
            console.log("❌ USER NOT FOUND");
            return res.status(400).json({
                message: "User not found.",
                success: false
            })
        }

        console.log("✓ User found");
        console.log("Resume URL:", user.profile.resume || "EMPTY/UNDEFINED");
        console.log("Resume Name:", user.profile.resumeOriginalName || "EMPTY/UNDEFINED");

        user = {
            _id: user._id,
            fullName: user.fullName,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        }

        console.log("✅ User data being sent to frontend");
        console.log("=".repeat(60) + "\n");

        return res.status(200).json({
            user,
            success: true
        })
    } catch (error) {
        console.log("❌ Get current user error:", error);
        return res.status(500).json({
            message: error.message || "Failed to fetch user",
            success: false
        });
    }
}