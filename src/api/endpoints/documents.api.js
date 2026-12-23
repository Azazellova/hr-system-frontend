import http from "../client/httpClient";
export const documentsApi = {
  byEmployee: (id) =>
    http.get(`/api/employees/${id}/documents`).then((r) => r.data),
  get: (id) => http.get(`/api/documents/${id}`).then((r) => r.data),
  createHiring: (payload) =>
    http.post("/api/documents/hiring", payload).then((r) => r.data),
};
