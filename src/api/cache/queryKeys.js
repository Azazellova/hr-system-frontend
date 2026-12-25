export const queryKeys = {
  employees: ["employees"],
  employee: (id) => ["employees", id],
  departments: ["departments"],
  positions: (departmentId) => ["positions", departmentId || "all"],
  requests: ["requests"],
  employeeRequests: (id) => ["requests", "employee", id],
  documents: (id) => ["documents", id],
};
