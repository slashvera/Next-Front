import axios from "axios";
import { getSession } from "@/api/getSession";

const userApi = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL + "/register/",
    headers: {
        "Content-Type": "application/json",
    },
});

userApi.interceptors.request.use(async (config) => {
    const session = await getSession();
    if (session?.user?.accessToken) {
        config.headers.Authorization = `Bearer ${session.user.accessToken}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export const getUsers = () => userApi.get("/");
export const getUser = (id) => userApi.get(`/${id}/`);
export const createUser = (user) => userApi.post("", user);
export const updateUser = (id, user) => userApi.put(`/${id}/`, user);
export const deleteUser = (id) => userApi.delete(`/${id}/`);
