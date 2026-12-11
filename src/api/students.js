import { createApi } from "@/api/axiosConfig";

const studentApi = createApi("/students/");

export const getStudents = () => studentApi.get("");
export const getStudent = (id_std) => studentApi.get(`${id_std}/`);
export const createStudent = (student) => studentApi.post("", student);
export const updateStudent = (id_std, student) => studentApi.put(`${id_std}/`, student);
export const deleteStudent = (id_std) => studentApi.delete(`${id_std}/`);
export const getMyStudent = () => studentApi.get("me/");
export const updateMyStudent = (student) => studentApi.patch("me/", student);
