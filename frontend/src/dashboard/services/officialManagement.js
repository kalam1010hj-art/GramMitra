import axios from "axios";

const base = import.meta.env.VITE_API_URL.replace(/\/?$/, "/") + "accounts/manage-officials/";
const config = () => ({ headers: { Authorization: `Token ${localStorage.getItem("token")}` } });

export const getOfficials = (params) => axios.get(base, { ...config(), params });
export const getOfficial = (id) => axios.get(`${base}${id}/`, config());
export const patchOfficial = (id, data) => axios.patch(`${base}${id}/`, data, config());

export const createOfficial = data => axios.post(base, data, config());
