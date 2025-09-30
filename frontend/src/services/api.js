import axios from "axios";
const API = axios.create({ baseURL: import.meta.env.VITE_API_URL || "http://localhost:4000" });
export default API;
export const fetchResources = () => API.get("/resources");
export const createResource = (payload) => API.post("/resources", payload);
