import axios from "axios";

// The backend determines the role scope; the client only chooses a date range.
export default function getAnalytics(days) {
  const base = (import.meta.env.VITE_API_URL ?? "").replace(/\/?$/, "/");
  return axios.get(base + "dashboard/analytics/", {
    params: { days },
    headers: { Authorization: `Token ${localStorage.getItem("token")}` },
  });
}
