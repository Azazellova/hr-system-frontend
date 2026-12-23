export const queryKeys = {
  employees: ["employees"],
  employee: (id) => ["employees", id],
  departments: ["departments"],
  positions: (departmentId) => ["positions", departmentId || "all"],
  requests: ["requests"],
  employeeRequests: (id) => ["requests", "employee", id],
  managerRequests: ["requests", "manager"],
  documents: (id) => ["documents", id],
};
