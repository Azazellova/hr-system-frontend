import http from "../client/httpClient";

const emptyString = (value) => value == null ? "" : String(value).trim();
const nullableId = (value) => value === "" || value == null ? null : Number(value);
const dateValue = (value) => value || "";

export const toEmployeeRequest = (values = {}) => {
  const payload = {
    lastName: emptyString(values.lastName),
    firstName: emptyString(values.firstName),
    middleName: emptyString(values.middleName),
    phone: emptyString(values.phone),
    address: emptyString(values.address),
    employmentStatus: emptyString(values.employmentStatus),
    workSchedule: emptyString(values.workSchedule),
    isActive: Boolean(values.isActive),
  };

  // Date and numeric schema fields must be omitted when the user leaves them blank;
  // an empty string or null is not a valid date/integer in the API contract.
  ["birthDate", "employmentDate", "dismissalDate"].forEach((field) => {
    if (values[field]) payload[field] = dateValue(values[field]);
  });
  ["departmentId", "positionId"].forEach((field) => {
    if (values[field] !== "" && values[field] != null) {
      payload[field] = Number(values[field]);
    }
  });
  if (values.email) payload.email = emptyString(values.email);
  return payload;
};

export const employeesApi = {
  list: () => http.get("/employees").then((r) => r.data),
  get: (id) => http.get(`/employees/${id}`).then((r) => r.data),
  search: (lastName) =>
    http.get("/employees/search", { params: { lastName } }).then((r) => r.data),
  byDepartment: (id) =>
    http.get(`/employees/department/${id}`).then((r) => r.data),
  create: (values) =>
    http.post("/employees", toEmployeeRequest(values)).then((r) => r.data),
  update: (id, values) =>
    http.put(`/employees/${id}`, toEmployeeRequest(values)).then((r) => r.data),
  remove: (id) => http.delete(`/employees/${id}`),
  archive: (id) => http.post(`/employees/${id}/archive`).then((r) => r.data),
  changeStatus: (id, isActive) =>
    http.patch(`/employees/${id}/status`, null, { params: { isActive: Boolean(isActive) } })
      .then((r) => r.data),
};
