import axios from "axios";

const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "",
  timeout: 15000,
  headers: { "Content-Type": "application/json", Accept: "application/json" },
});

httpClient.interceptors.request.use((config) => {
  const session = JSON.parse(sessionStorage.getItem("hr_session") || "null");
  if (session?.employeeId && session?.sessionId) {
    config.headers["X-Employee-Id"] = String(session.employeeId);
    config.headers["X-Session-Id"] = session.sessionId;
  }
  return config;
});

httpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;

    if (status === 401) {
      sessionStorage.removeItem("hr_session");

      if (!window.location.pathname.startsWith("/login")) {
        window.location.assign("/login");
      }
    }

    let userMessage = "Не удалось выполнить запрос";

    if (error.response) {
      const details = error.response.data?.details;
      userMessage =
        (typeof details === "string" ? details : details && Object.values(details).join("; ")) ||
        error.response.data?.message ||
        error.response.data?.error ||
        `Ошибка сервера: ${status}`;
    } else if (error.code === "ECONNABORTED") {
      userMessage = "Сервер не ответил за отведённое время. Попробуйте ещё раз.";
    } else if (error.request) {
      userMessage = "Не удалось связаться с сервером. Проверьте подключение.";
    }

    return Promise.reject({
      ...error,
      userMessage,
    });
  }
);

export default httpClient;
