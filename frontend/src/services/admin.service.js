import { api } from "./api";

export const adminService = {
  async listUsers() { const { data } = await api.get("/admin/users"); return data.data; },
  async deleteUser(id) { const { data } = await api.delete(`/admin/user/${id}`); return data.data; },
  async listDetections() { const { data } = await api.get("/admin/detections"); return data.data; },
};
