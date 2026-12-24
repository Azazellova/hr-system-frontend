import http from "../client/httpClient";

export const organizationApi = {
  departments: () => http.get("/departments").then((r) => r.data),
  tree: () => http.get("/departments/tree").then((r) => r.data),
  createDepartment: (values) =>
    http.post("/departments", {
      name: String(values.name ?? "").trim(),
      ...(values.parentDepartmentId !== "" && values.parentDepartmentId != null
        ? { parentDepartmentId: Number(values.parentDepartmentId) } : {}),
    }).then((r) => r.data),
  updateDepartment: (id, values) =>
    http.put(`/departments/${id}`, {
      name: String(values.name ?? "").trim(),
      ...(values.parentDepartmentId !== "" && values.parentDepartmentId != null
        ? { parentDepartmentId: Number(values.parentDepartmentId) } : {}),
    }).then((r) => r.data),
  assignManager: (departmentId, managerId) =>
    http.put(`/departments/${departmentId}/manager`, { managerId: Number(managerId) })
      .then((r) => r.data),
  positions: (departmentId) =>
    http.get("/positions", { params: departmentId ? { departmentId: Number(departmentId) } : {} })
      .then((r) => r.data),
  createPosition: (values) =>
    http.post("/positions", {
      name: String(values.name ?? "").trim(),
      departmentId: Number(values.departmentId),
    }).then((r) => r.data),
  updatePosition: (id, values) =>
    http.put(`/positions/${id}`, {
      name: String(values.name ?? "").trim(),
      departmentId: Number(values.departmentId),
    }).then((r) => r.data),
};
