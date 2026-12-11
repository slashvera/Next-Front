import { createApi } from "@/api/axiosConfig";

const userApi = createApi("/register/");

export const getUsers = () => userApi.get("");
export const getUser = (id) => userApi.get(`${id}/`);
export const createUser = (user) => userApi.post("", user);
export const updateUser = (id, user) => userApi.put(`${id}/`, user);
export const deleteUser = (id) => userApi.delete(`${id}/`);
