import { api } from "./api";

export const authService = {
  async signup(payload) { const { data } = await api.post("/auth/signup", payload); return data.data; },
  async login(payload) { const { data } = await api.post("/auth/login", payload); return data.data; },
  async verifyEmail(payload) { const { data } = await api.post("/auth/verify-email", payload); return data.data; },
  async forgotPassword(payload) { const { data } = await api.post("/auth/forgot-password", payload); return data.data; },
  async resetPassword(payload) { const { data } = await api.post("/auth/reset-password", payload); return data.data; },
  async profile() { const { data } = await api.get("/user/profile"); return data.data; },
  async history() { const { data } = await api.get("/user/history"); return data.data; },
};
