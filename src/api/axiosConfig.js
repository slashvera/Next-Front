import axios from "axios";
import { getSession } from "@/api/getSession";
import { signOut } from "next-auth/react";
import { notify } from "@/hooks/useNotify";
import { translateOutsideReact } from "@/i18n/clientTranslate";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL;

function attachAuth(instance) {
  instance.interceptors.request.use(async (config) => {
    const session = await getSession();
    if (session?.error === "RefreshAccessTokenError") {
      notify.error(translateOutsideReact("auth.sessionExpired"));
      await signOut({ redirect: false });
      window.location.assign("/authentication/login");
      return config;
    }
    if (session?.user?.accessToken) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${session.user.accessToken}`;
    }
    return config;
  });

  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const original = error.config;
      if (error.response?.status === 401 && original && !original._retry) {
        original._retry = true;
        const session = await getSession();
        if (session?.user?.accessToken && session?.error !== "RefreshAccessTokenError") {
          original.headers = original.headers ?? {};
          original.headers.Authorization = `Bearer ${session.user.accessToken}`;
          return instance(original);
        }
        notify.error(translateOutsideReact("auth.sessionExpired"));
        await signOut({ redirect: false });
      window.location.assign("/authentication/login");
      }
      return Promise.reject(error);
    }
  );
  return instance;
}

export function createApi(path = "") {
  const instance = axios.create({
    baseURL: `${BASE_URL}${path}`,
    headers: { "Content-Type": "application/json" },
  });
  return attachAuth(instance);
}

const apiInstance = createApi("");
export default apiInstance;
