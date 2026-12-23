import http from "../client/httpClient";
export const employeesApi = {
  list: () => http.get("/employees").then((r) => r.data),
  get: (id) => http.get(`/employees/${id}`).then((r) => r.data),
  search: (lastName) =>
    http.get("/employees/search", { params: { lastName } }).then((r) => r.data),
  byDepartment: (id) =>
    http.get(`/employees/department/${id}`).then((r) => r.data),
  create: (payload) => http.post("/employees", payload).then((r) => r.data),
  update: (id, payload) =>
    http.put(`/employees/${id}`, payload).then((r) => r.data),
  remove: (id) => http.delete(`/employees/${id}`),
  changeStatus: (id, isActive) =>
    http
      .patch(`/employees/${id}/status`, null, { params: { isActive } })
      .then((r) => r.data),
};
