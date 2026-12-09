import axios from "axios";

const URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/?$/, "/");

// Pagination URLs already carry the applied category and search parameters.
export default function getSchemes(category, search, url) {
  if (url) return axios.get(url);
  return axios.get(URL + "schemes/", { params: { category: category || undefined, search: search || undefined } });
}

export function getSchemeDetails(id) {
  return axios.get(URL + "schemes/" + id);
}
