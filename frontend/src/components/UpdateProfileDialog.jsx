import { useState, useRef, useEffect } from 'react'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogDescription } from './ui/dialog'
import { Label } from './ui/label'
import { Input } from './ui/input'
import { Button } from './ui/button'
import { Loader2 } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import axios from 'axios'
import { USER_API_END_POINT } from '@/utils/constant'
import { setUser } from '@/redux/authSlice'
import { toast } from 'sonner'

const UpdateProfileDialog = ({ open, setOpen }) => {
    const [loading, setLoading] = useState(false);
    const { user } = useSelector(store => store.auth);
    const fileInputRef = useRef(null);

    const [input, setInput] = useState({
        fullName: user?.fullName || "",
        email: user?.email || "",
        phoneNumber: user?.phoneNumber || "",
        bio: user?.profile?.bio || "",
        skills: user?.profile?.skills && Array.isArray(user?.profile?.skills) ? user?.profile?.skills.join(",") : "",
        file: null
    });
    const dispatch = useDispatch();

    // Reset form when dialog opens
    useEffect(() => {
        if (open) {
            console.log("📌 Dialog opened - Resetting form");
            setInput({
                fullName: user?.fullName || "",
                email: user?.email || "",
                phoneNumber: user?.phoneNumber || "",
                bio: user?.profile?.bio || "",
                skills: user?.profile?.skills && Array.isArray(user?.profile?.skills) ? user?.profile?.skills.join(",") : "",
                file: null
            });
            
            // Reset file input
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
                console.log("✓ File input cleared");
            }
        }
    }, [open, user]);

    const changeEventHandler = (e) => {
        setInput({ ...input, [e.target.name]: e.target.value });
    }

    const fileChangeHandler = (e) => {
        const file = e.target.files?.[0];
        console.log("📎 FILE SELECTED:");
        console.log("   Name:", file?.name || "NONE");
        console.log("   Size:", file?.size || "N/A", "bytes");
        console.log("   Type:", file?.type || "N/A");
        setInput({ ...input, file })
    }

    const submitHandler = async (e) => {
        e.preventDefault();
        console.log("=".repeat(50));
        console.log("FORM SUBMISSION STARTED");
        console.log("Current input state:", input);
        console.log("File to upload:", input.file ? `${input.file.name} (${input.file.size} bytes)` : "NO FILE");
        
        const formData = new FormData();
        formData.append("fullName", input.fullName);
        formData.append("email", input.email);
        formData.append("phoneNumber", input.phoneNumber);
        formData.append("bio", input.bio);
        formData.append("skills", input.skills);
        
        if (input.file && input.file instanceof File) {
            console.log("✅ File is a valid File object, appending to FormData");
            formData.append("file", input.file);
        } else {
            console.log("❌ File is NOT being appended - either null or not a File instance");
            if (input.file) {
                console.log("File type:", typeof input.file);
            }
        }
        
        try {
            setLoading(true);
            console.log("Sending request to:", `${USER_API_END_POINT}/profile/update`);
            
            const res = await axios.post(`${USER_API_END_POINT}/profile/update`, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data'
                },
                withCredentials: true
            });
            
            console.log("✅ Update response received:", res.data);
            
            if (res.data.success) {
                console.log("✅ Profile update successful");
                console.log("User data returned:", res.data.user);
                console.log("Resume URL:", res.data.user?.profile?.resume || "EMPTY/UNDEFINED");
                console.log("Resume Name:", res.data.user?.profile?.resumeOriginalName || "EMPTY/UNDEFINED");
                
                // Log the entire profile object
                console.log("Full profile object:", JSON.stringify(res.data.user?.profile, null, 2));
                
                dispatch(setUser(res.data.user));
                toast.success(res.data.message);
                
                // Wait a moment for Redux to update before closing
                setTimeout(() => {
                    setOpen(false);
                }, 500);
            }
        } catch (error) {
            console.log("❌ Update error:", error);
            console.log("Error response:", error.response?.data);
            toast.error(error.response?.data?.message || "Error updating profile");
        } finally{
            setLoading(false);
            console.log("=".repeat(50));
        }
    }



    return (
        <div>
            <Dialog open={open}>
                <DialogContent className="sm:max-w-[425px]" onInteractOutside={() => setOpen(false)}>
                    <DialogHeader>
                        <DialogTitle>Update Profile</DialogTitle>
                        <DialogDescription>Make changes to your profile information</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={submitHandler}>
                        <div className='grid gap-4 py-4'>
                            <div className='grid grid-cols-4 items-center gap-4'>
                                <Label htmlFor="name" className="text-right">Name</Label>
                                <Input
                                    id="name"
                                    name="fullName"
                                    type="text"
                                    value={input.fullName}
                                    onChange={changeEventHandler}
                                    className="col-span-3"
                                />
                            </div>
                            <div className='grid grid-cols-4 items-center gap-4'>
                                <Label htmlFor="email" className="text-right">Email</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    value={input.email}
                                    onChange={changeEventHandler}
                                    className="col-span-3"
                                />
                            </div>
                            <div className='grid grid-cols-4 items-center gap-4'>
                                <Label htmlFor="number" className="text-right">Number</Label>
                                <Input
                                    id="number"
                                    name="phoneNumber"
                                    value={input.phoneNumber}
                                    onChange={changeEventHandler}
                                    className="col-span-3"
                                />
                            </div>
                            <div className='grid grid-cols-4 items-center gap-4'>
                                <Label htmlFor="bio" className="text-right">Bio</Label>
                                <Input
                                    id="bio"
                                    name="bio"
                                    value={input.bio}
                                    onChange={changeEventHandler}
                                    className="col-span-3"
                                />
                            </div>
                            <div className='grid grid-cols-4 items-center gap-4'>
                                <Label htmlFor="skills" className="text-right">Skills</Label>
                                <Input
                                    id="skills"
                                    name="skills"
                                    value={input.skills}
                                    onChange={changeEventHandler}
                                    className="col-span-3"
                                />
                            </div>
                            <div className='grid grid-cols-4 items-center gap-4'>
                                <Label htmlFor="file" className="text-right">Resume</Label>
                                <Input
                                    ref={fileInputRef}
                                    id="file"
                                    name="file"
                                    type="file"
                                    accept="application/pdf"
                                    onChange={fileChangeHandler}
                                    className="col-span-3"
                                />
                            </div>
                        </div>
                        <DialogFooter>
                            {
                                loading ? <Button className="w-full my-4"> <Loader2 className='mr-2 h-4 w-4 animate-spin' /> Please wait </Button> : <Button type="submit" className="w-full my-4">Update</Button>
                            }
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    )
}

export default UpdateProfileDialog