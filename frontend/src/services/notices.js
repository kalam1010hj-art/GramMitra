import axios from "axios";

// Normalize the base URL to avoid unnecessary redirects.
const URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/?$/, "/");

export default function getTrickerNotices() {
  return axios.get(URL + "notices/tricker");
}

export function getNotices(url, search) {
  if (url) return axios.get(url);
  return axios.get(URL + "notices/", { params: { page_size: 10, search: search || undefined } });
}

export function getNoticeDetails(id) {
  return axios.get(URL + "notices/" + id);
}
