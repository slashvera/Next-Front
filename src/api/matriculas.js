import { createApi } from "@/api/axiosConfig";

const matriculasApi = createApi("/matriculas/");

export const getMatriculas = () => matriculasApi.get("");
export const getMatricula = (id_matricula) => matriculasApi.get(`${id_matricula}/`);
export const createMatricula = (matricula) => matriculasApi.post("", matricula);
export const updateMatricula = (id_matricula, matricula) => matriculasApi.patch(`${id_matricula}/`, matricula);
