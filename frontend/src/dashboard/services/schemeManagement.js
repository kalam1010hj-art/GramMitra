import axios from "axios";

const base = (import.meta.env.VITE_API_URL ?? "").replace(/\/?$/, "/") + "schemes/manage/";
const config = () => ({ headers: { Authorization: `Token ${localStorage.getItem("token")}` } });
export const getSchemes = params => axios.get(base, { ...config(), params });
export const createScheme = data => axios.post(base, data, config());
export const patchScheme = (id, data) => axios.patch(`${base}${id}/`, data, config());
export const deleteScheme = id => axios.delete(`${base}${id}/`, config());
