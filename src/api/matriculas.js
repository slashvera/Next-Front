import { createApi } from "@/api/axiosConfig";

const matriculasApi = createApi("/matriculas/");

export const getMatriculas = () => matriculasApi.get("");
export const createMatricula = (matricula) => matriculasApi.post("", matricula);
