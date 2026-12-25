import http from "../client/httpClient";

const departmentPayload = (values = {}) => ({
  name: String(values.name ?? "").trim(),
  ...(values.parentDepartmentId !== "" && values.parentDepartmentId != null
    ? { parentDepartmentId: Number(values.parentDepartmentId) } : {}),
});

const positionPayload = (values = {}) => ({
  name: String(values.name ?? "").trim(),
  departmentId: Number(values.departmentId),
});

export const organizationApi = {
  // Public read-only endpoints used by the vacancy application form before login.
  publicDepartments: () => http.get("/public/departments").then((r) => r.data),
  publicPositions: (departmentId) =>
    http.get("/public/positions", { params: departmentId ? { departmentId: Number(departmentId) } : {} }).then((r) => r.data),
  departments: () => http.get("/departments").then((r) => r.data),
  department: (id) => http.get(`/departments/${id}`).then((r) => r.data),
  tree: () => http.get("/departments/tree").then((r) => r.data),
  createDepartment: (values) => http.post("/departments", departmentPayload(values)).then((r) => r.data),
  updateDepartment: (id, values) => http.put(`/departments/${id}`, departmentPayload(values)).then((r) => r.data),
  deleteDepartment: (id) => http.delete(`/departments/${id}`),
  assignManager: (departmentId, managerId) =>
    http.put(`/departments/${departmentId}/manager`, { managerId: Number(managerId) }).then((r) => r.data),
  removeManager: (departmentId) => http.delete(`/departments/${departmentId}/manager`).then((r) => r.data),
  positions: (departmentId) =>
    http.get("/positions", { params: departmentId ? { departmentId: Number(departmentId) } : {} }).then((r) => r.data),
  position: (id) => http.get(`/positions/${id}`).then((r) => r.data),
  createPosition: (values) => http.post("/positions", positionPayload(values)).then((r) => r.data),
  updatePosition: (id, values) => http.put(`/positions/${id}`, positionPayload(values)).then((r) => r.data),
  deletePosition: (id) => http.delete(`/positions/${id}`),
};
