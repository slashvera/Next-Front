import axios from "axios";
import { getSession } from "@/api/getSession";

const matriculasApi = axios.create({
    baseURL: process.env.NEXT_PUBLIC_API_URL + "/matriculas/",
    headers: {
        "Content-Type": "application/json",
    },
});

matriculasApi.interceptors.request.use(async (config) => {
    const session = await getSession();
    if (session?.user?.accessToken) {
        config.headers.Authorization = `Bearer ${session.user.accessToken}`;
    }
    return config;
}, (error) => {
    return Promise.reject(error);
});

export const getMatriculas = () => matriculasApi.get("/");
export const createMatricula = (matricula) => matriculasApi.post("/", matricula);
