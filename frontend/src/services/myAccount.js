import axios from "axios";

// Obtain the current token at request time, including after a new login.
const base = (import.meta.env.VITE_API_URL ?? "").replace(/\/?$/, "/");
const auth = () => ({ headers: { Authorization: `Token ${localStorage.getItem("token")}` } });

// Return promises so pages can control their loading and error states.
export const getMyGrievances = params => axios.get(base + "grievances/mine/", { ...auth(), params });
export const changePassword = payload => axios.post(base + "accounts/change-password/", payload, auth());
