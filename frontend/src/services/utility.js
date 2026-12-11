import axios from "axios";

const URL = (import.meta.env.VITE_API_URL ?? "").replace(/\/?$/, "/");

// Retrieve only public, active utilities and their enabled schedules.
export default function getUtility(options) {
  return axios.get(URL + "utility/", options);
}
