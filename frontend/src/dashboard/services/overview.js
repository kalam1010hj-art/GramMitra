import axios from "axios";

// Return the Axios promise; the overview owns loading and feedback state.
export default function getOverview() {
  const base = (import.meta.env.VITE_API_URL ?? "").replace(/\/?$/, "/");
  return axios.get(base + "dashboard/overview/", {
    headers: { Authorization: `Token ${localStorage.getItem("token")}` },
  });
}
