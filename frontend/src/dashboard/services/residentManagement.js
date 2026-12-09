import axios from "axios";

const base = import.meta.env.VITE_API_URL.replace(/\/?$/, "/") + "accounts/manage-residents/";
const config = () => ({ headers: { Authorization: `Token ${localStorage.getItem("token")}` } });

export const getResidents = (params) => axios.get(base, { ...config(), params });
export const getResident = (id) => axios.get(`${base}${id}/`, config());
export const patchResident = (id, data) => axios.patch(`${base}${id}/`, data, config());
