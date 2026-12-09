import axios from "axios";

const base = (import.meta.env.VITE_API_URL ?? "").replace(/\/?$/, "/") + "notices/manage/";
const config = () => ({ headers: { Authorization: `Token ${localStorage.getItem("token")}` } });
export const getNotices = params => axios.get(base, { ...config(), params });
export const createNotice = data => axios.post(base, data, config());
export const patchNotice = (id, data) => axios.patch(`${base}${id}/`, data, config());
export const deleteNotice = id => axios.delete(`${base}${id}/`, config());
