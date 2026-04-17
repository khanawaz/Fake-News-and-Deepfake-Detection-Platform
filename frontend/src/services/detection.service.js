import { api } from "./api";

export const detectionService = {
  async detectFakeNews(payload) { const { data } = await api.post("/detect/fake-news", payload); return data.data; },
  async detectDeepfake(file) { const formData = new FormData(); formData.append("image", file); const { data } = await api.post("/detect/deepfake", formData); return data.data; },
};
