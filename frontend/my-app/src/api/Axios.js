import axios from "axios";

export const API = axios.create({
  baseURL: "http://localhost:5000/api",
  // baseURL: "https://chatbot-backend-w9cw.onrender.com/api",
  withCredentials: true,
});
