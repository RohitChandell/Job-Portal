import { useEffect } from 'react'
import axios from 'axios'
import { USER_API_END_POINT } from '@/utils/constant'
import { useDispatch } from 'react-redux'
import { setUser } from '@/redux/authSlice'

const useGetCurrentUser = () => {
    const dispatch = useDispatch();

    useEffect(() => {
        const fetchCurrentUser = async () => {
            try {
                const res = await axios.get(`${USER_API_END_POINT}/profile/get`, {
                    withCredentials: true
                });
                
                if (res.data.success) {
                    console.log("Current user fetched:", res.data.user);
                    dispatch(setUser(res.data.user));
                }
            } catch (error) {
                console.log("Error fetching current user:", error);
                // User is not authenticated, which is fine
            }
        };

        fetchCurrentUser();
    }, [dispatch]);
};

export default useGetCurrentUser;
