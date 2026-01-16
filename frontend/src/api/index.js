import client from "./client";

export const authAPI = {
  register: (email, password, fullName, organization, role) =>
    client.post("/auth/register", {
      email,
      password,
      fullName,
      organization,
      role,
    }),

  login: (email, password) => client.post("/auth/login", { email, password }),

  verify: () => client.get("/auth/verify"),
};

export const datasetsAPI = {
  getAll: () => client.get("/datasets"),

  getById: (id) => client.get(`/datasets/${id}`),

  upload: (formData) =>
    client.post("/datasets/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),

  create: (data) => client.post("/datasets", data),

  update: (id, data) => client.put(`/datasets/${id}`, data),

  delete: (id) => client.delete(`/datasets/${id}`),
};

export const usageAPI = {
  log: (datasetId, eventType, amount) =>
    client.post("/usage/log", {
      dataset_id: datasetId,
      event_type: eventType,
      amount,
    }),

  getSummary: () => client.get("/usage/summary"),
};
