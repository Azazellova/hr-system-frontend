import http from "../client/httpClient";
export const organizationApi = {
  departments: () => http.get("/departments").then((r) => r.data),
  tree: () => http.get("/departments/tree").then((r) => r.data),
  positions: (departmentId) =>
    http
      .get("/positions", { params: departmentId ? { departmentId } : {} })
      .then((r) => r.data),
};
