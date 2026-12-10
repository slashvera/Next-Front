import axios from "axios";
import { getSession } from "@/api/getSession";
import { notify } from "@/hooks/useNotify";

const apiInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiInstance.interceptors.request.use(async (config) => {
  const session = await getSession();
  if (session?.user?.accessToken) {
    config.headers.Authorization = `Bearer ${session.user.accessToken}`;
  }
  return config;
});

apiInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      notify.error("Has estado inactivo demasiado tiempo. Tu sesión ha expirado.");
      window.location.href = "/authentication/login";
    }
    return Promise.reject(error);
  }
);

export default apiInstance;
