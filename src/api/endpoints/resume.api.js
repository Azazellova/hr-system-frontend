import http from "../client/httpClient";

export const resumeApi = {
  submit: (formData) =>
    http
      .post("/public/resumes", formData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 30000,
      })
      .then((response) => response.data),
};
