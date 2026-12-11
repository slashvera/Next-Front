import { createApi } from "@/api/axiosConfig";

const notasApi = createApi("/nota/");

export const getNotas = () => notasApi.get("");
export const getNota = (id_nota) => notasApi.get(`${id_nota}/`);
export const createNota = (nota) => notasApi.post("", nota);
export const updateNota = (id_nota, nota) => notasApi.patch(`${id_nota}/`, nota);
