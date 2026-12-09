import axios from "axios";

const base = (import.meta.env.VITE_API_URL ?? "").replace(/\/?$/, "/") + "utility/manage/";

// Read the current token for each request instead of caching it at module load.
const config = () => ({ headers: { Authorization: `Token ${localStorage.getItem("token")}` } });

// Utility CRUD: each function returns an Axios promise to its caller.
export const getUtilities = params => axios.get(base, { ...config(), params });
export const createUtility = data => axios.post(base, data, config());
export const patchUtility = (id, data) => axios.patch(`${base}${id}/`, data, config());
export const deleteUtility = id => axios.delete(`${base}${id}/`, config());

// Schedule CRUD uses separate endpoints because a utility can have many schedules.
export const createSchedule = data => axios.post(base + "schedules/", data, config());
export const patchSchedule = (id, data) => axios.patch(`${base}schedules/${id}/`, data, config());
export const deleteSchedule = id => axios.delete(`${base}schedules/${id}/`, config());
