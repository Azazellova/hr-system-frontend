import http from "../client/httpClient";
export const requestsApi = {
  list: () => http.get("/hr/requests").then((r) => r.data),
  byEmployee: (id) =>
    http.get(`/hr/requests/employee/${id}`).then((r) => r.data),
  managerPending: () => http.get("/hr/requests/manager").then((r) => r.data),
  managerApprove: (id) =>
    http.post(`/hr/requests/${id}/manager-approve`).then((r) => r.data),
  managerReject: (id) =>
    http.post(`/hr/requests/${id}/manager-reject`).then((r) => r.data),
  get: (id) => http.get(`/hr/requests/${id}`).then((r) => r.data),
  create: (type, payload) => {
    const paths = {
      HIRING: "hiring",
      TRANSFER: "transfers",
      INCREASE: "increases",
      DISMISSAL: "dismissals",
      VACATION: "vacations",
      SICK_LEAVE: "sick-leaves",
    };
    return http
      .post(`/hr/requests/${paths[type] || ""}`, payload)
      .then((r) => r.data);
  },
  approve: (id) => http.post(`/hr/requests/${id}/approve`).then((r) => r.data),
  reject: (id) => http.post(`/hr/requests/${id}/reject`).then((r) => r.data),
};
