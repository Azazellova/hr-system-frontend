import http from "../client/httpClient";

export const authApi = {
  login: (payload) => http.post("/auth/login", payload).then((r) => r.data),
  validate: () => http.get("/auth/validate").then((r) => r.data),
  createAccount: (payload) => http.post("/auth/accounts", payload).then((r) => r.data),
  temporaryPassword: (employeeId) =>
    http.get(`/auth/accounts/${employeeId}/temporary-password`).then((r) => r.data),
  changePassword: (payload) => http.post("/auth/change-password", payload).then((r) => r.data),
  logout: (sessionId) =>
    http.post("/auth/logout", null, { headers: { "X-Session-Id": sessionId } }).then((r) => r.data),
};
