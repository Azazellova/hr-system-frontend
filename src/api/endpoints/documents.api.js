import http from "../client/httpClient";

export const toHiringDocumentRequest = (values = {}) => {
  const employeeId = Number(values.employeeId);
  const eventId = Number(values.eventId);
  const salary = Number(values.salary);
  if (!Number.isInteger(employeeId) || employeeId < 0) throw new Error("Некорректный employeeId");
  if (!Number.isInteger(eventId) || eventId < 0) throw new Error("Некорректный eventId");
  if (!Number.isFinite(salary) || salary < 0) throw new Error("Оклад должен быть числом не меньше 0");
  const payload = {
    employeeId,
    eventId,
    employeeFullName: String(values.employeeFullName ?? "").trim(),
    departmentName: String(values.departmentName ?? "").trim(),
    positionName: String(values.positionName ?? "").trim(),
    employmentDate: values.employmentDate || "",
    salary,
    employerName: String(values.employerName ?? "").trim(),
    contractNumber: String(values.contractNumber ?? "").trim(),
  };
  for (const field of ["employeeFullName", "departmentName", "positionName", "employmentDate", "employerName", "contractNumber"]) {
    if (!payload[field]) throw new Error(`Поле ${field} обязательно для создания документа`);
  }
  return payload;
};

export const documentsApi = {
  byEmployee: (id) => http.get(`/api/employees/${id}/documents`).then((r) => r.data),
  get: (id) => http.get(`/api/documents/${id}`).then((r) => r.data),
  createHiring: (values) =>
    http.post("/api/documents/hiring", toHiringDocumentRequest(values)).then((r) => r.data),
};
