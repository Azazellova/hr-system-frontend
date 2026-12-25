import http from "../client/httpClient";

const text = (value) => String(value ?? "").trim();
const numericId = (value, field) => {
  const number = Number(value);
  if (!Number.isInteger(number) || number <= 0) throw new Error(`${field} должен быть положительным целым числом`);
  return number;
};
const requiredText = (value, field) => {
  const result = text(value);
  if (!result) throw new Error(`Поле ${field} обязательно`);
  return result;
};
const requiredDate = (value, field) => {
  if (!value) throw new Error(`Поле ${field} обязательно`);
  return value;
};

export const toHiringDocumentRequest = (values = {}) => {
  const salary = Number(values.salary);
  if (!Number.isFinite(salary) || salary < 0) throw new Error("Оклад должен быть числом не меньше 0");
  return {
    employeeId: numericId(values.employeeId, "employeeId"),
    eventId: numericId(values.eventId, "eventId"),
    employeeFullName: requiredText(values.employeeFullName, "employeeFullName"),
    departmentName: requiredText(values.departmentName, "departmentName"),
    positionName: requiredText(values.positionName, "positionName"),
    employmentDate: requiredDate(values.employmentDate, "employmentDate"),
    salary,
    employerName: requiredText(values.employerName, "employerName"),
    contractNumber: requiredText(values.contractNumber, "contractNumber"),
  };
};

export const toIncreaseDocumentRequest = (values = {}) => ({
  employeeId: numericId(values.employeeId, "employeeId"),
  eventId: numericId(values.eventId, "eventId"),
  employeeFullName: requiredText(values.employeeFullName, "employeeFullName"),
  oldPositionName: requiredText(values.oldPositionName, "oldPositionName"),
  newPositionName: requiredText(values.newPositionName, "newPositionName"),
  effectiveDate: requiredDate(values.effectiveDate, "effectiveDate"),
  reason: requiredText(values.reason, "reason"),
});

const toAbsenceDocumentRequest = (values = {}) => ({
  employeeId: numericId(values.employeeId, "employeeId"),
  eventId: numericId(values.eventId, "eventId"),
  employeeFullName: requiredText(values.employeeFullName, "employeeFullName"),
  startDate: requiredDate(values.startDate, "startDate"),
  endDate: requiredDate(values.endDate, "endDate"),
  reason: requiredText(values.reason, "reason"),
});

export const toDismissalDocumentRequest = (values = {}) => ({
  employeeId: numericId(values.employeeId, "employeeId"),
  eventId: numericId(values.eventId, "eventId"),
  employeeFullName: requiredText(values.employeeFullName, "employeeFullName"),
  dismissalDate: requiredDate(values.dismissalDate, "dismissalDate"),
  reason: requiredText(values.reason, "reason"),
});

export const documentsApi = {
  byEmployee: (id) => http.get(`/api/employees/${numericId(id, "employeeId")}/documents`).then((r) => r.data),
  get: (id) => http.get(`/api/documents/${numericId(id, "documentId")}`).then((r) => r.data),
  createHiring: (values) => http.post("/api/documents/hiring", toHiringDocumentRequest(values)).then((r) => r.data),
  createIncrease: (values) => http.post("/api/documents/increases", toIncreaseDocumentRequest(values)).then((r) => r.data),
  createSickLeave: (values) => http.post("/api/documents/sick-leaves", toAbsenceDocumentRequest(values)).then((r) => r.data),
  createVacation: (values) => http.post("/api/documents/vacations", toAbsenceDocumentRequest(values)).then((r) => r.data),
  createDismissal: (values) => http.post("/api/documents/dismissals", toDismissalDocumentRequest(values)).then((r) => r.data),
};
