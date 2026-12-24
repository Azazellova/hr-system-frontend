import http from "../client/httpClient";

const date = (value) => value || "";
const text = (value) => value == null ? "" : String(value).trim();
const id = (value) => Number(value);

export const buildHrRequestPayload = (type, values = {}) => {
  const common = {
    employeeId: id(values.employeeId),
    startDate: date(values.startDate),
    reason: text(values.reason),
  };

  switch (type) {
    case "HIRING":
      return {
        lastName: text(values.lastName),
        firstName: text(values.firstName),
        middleName: text(values.middleName),
        birthDate: date(values.birthDate),
        phone: text(values.phone),
        email: text(values.email),
        address: text(values.address),
        workSchedule: text(values.workSchedule),
        departmentId: id(values.departmentId),
        positionId: id(values.positionId),
        startDate: date(values.startDate),
        reason: text(values.reason),
      };
    case "TRANSFER":
      return {
        ...common,
        departmentId: id(values.departmentId),
        positionId: id(values.positionId),
      };
    case "INCREASE":
      return { ...common, positionId: id(values.positionId) };
    case "DISMISSAL":
      return common;
    case "VACATION":
    case "SICK_LEAVE":
      return { ...common, endDate: date(values.endDate) };
    default:
      throw new Error(`Неизвестный тип кадровой заявки: ${type}`);
  }
};

const paths = {
  HIRING: "hiring",
  TRANSFER: "transfers",
  INCREASE: "increases",
  DISMISSAL: "dismissals",
  VACATION: "vacations",
  SICK_LEAVE: "sick-leaves",
};

export const requestsApi = {
  list: () => http.get("/hr/requests").then((r) => r.data),
  byEmployee: (id) => http.get(`/hr/requests/employee/${id}`).then((r) => r.data),
  managerPending: () => http.get("/hr/requests/manager").then((r) => r.data),
  managerApprove: (id) => http.post(`/hr/requests/${id}/manager-approve`).then((r) => r.data),
  managerReject: (id) => http.post(`/hr/requests/${id}/manager-reject`).then((r) => r.data),
  get: (id) => http.get(`/hr/requests/${id}`).then((r) => r.data),
  create: (type, values) => {
    const path = paths[type];
    if (!path) throw new Error(`Неизвестный тип кадровой заявки: ${type}`);
    return http.post(`/hr/requests/${path}`, buildHrRequestPayload(type, values))
      .then((r) => r.data);
  },
  approve: (id) => http.post(`/hr/requests/${id}/approve`).then((r) => r.data),
  reject: (id) => http.post(`/hr/requests/${id}/reject`).then((r) => r.data),
};
