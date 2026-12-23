import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { authApi } from "./api/endpoints/auth.api";
import { employeesApi } from "./api/endpoints/employees.api";
import { queryKeys } from "./api/cache/queryKeys";
import AppLayout from "./layouts/AppLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import RequestsPage from "./pages/RequestsPage";
import DocumentsPage from "./pages/DocumentsPage";
import HrRequestsPage from "./pages/HrRequestsPage";
import EmployeesPage from "./pages/EmployeesPage";
import OrganizationPage from "./pages/OrganizationPage";
import ManagerPage from "./pages/ManagerPage";
import { Spin, Result } from "antd";

function Protected({ children }) {
  const session = JSON.parse(sessionStorage.getItem("hr_session") || "null");
  const location = useLocation();
  if (!session?.employeeId || !session?.sessionId)
    return <Navigate to="/login" replace state={{ from: location }} />;
  return children;
}
function WorkspaceRoutes() {
  const session = JSON.parse(sessionStorage.getItem("hr_session") || "null");
  const validation = useQuery({
    queryKey: ["auth", "validate", session?.sessionId],
    queryFn: authApi.validate,
    enabled: !!session?.sessionId,
    retry: false,
  });
  const employee = useQuery({
    queryKey: queryKeys.employee(session?.employeeId),
    queryFn: () => employeesApi.get(session.employeeId),
    enabled: !!session?.employeeId && !validation.isError,
  });
  if (validation.isLoading || employee.isLoading)
    return (
      <div className="loading-screen">
        <Spin size="large" />
        <span>Загружаем рабочее пространство…</span>
      </div>
    );
  if (validation.isError) return <Navigate to="/login" replace />;
  const role = Number(session?.roleId);
  const hr = role === 1;
  const admin = role === 4;
  return (
    <AppLayout session={session} employee={employee.data}>
      <Routes>
        <Route
          index
          element={
            role === 3 ? (
              <ManagerPage session={session} />
            ) : admin ? (
              <EmployeesPage />
            ) : (
              <DashboardPage session={session} employee={employee.data} />
            )
          }
        />
        <Route
          path="profile"
          element={
            <ProfilePage
              employee={employee.data}
              loading={employee.isLoading}
            />
          }
        />
        <Route path="requests" element={<RequestsPage session={session} />} />
        <Route path="documents" element={<DocumentsPage session={session} />} />
        <Route
          path="hr-requests"
          element={
            hr ? (
              <HrRequestsPage />
            ) : (
              <Result status="403" title="Нет доступа" />
            )
          }
        />
        <Route
          path="employees"
          element={
            hr || admin ? (
              <EmployeesPage />
            ) : (
              <Result status="403" title="Нет доступа" />
            )
          }
        />
        <Route
          path="organization"
          element={
            hr || admin ? (
              <OrganizationPage />
            ) : (
              <Result status="403" title="Нет доступа" />
            )
          }
        />
        <Route
          path="manager"
          element={
            role === 3 ? (
              <ManagerPage session={session} />
            ) : (
              <Result status="403" title="Нет доступа" />
            )
          }
        />
        <Route path="*" element={<Navigate to="/app" replace />} />
      </Routes>
    </AppLayout>
  );
}
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/app/*"
        element={
          <Protected>
            <WorkspaceRoutes />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/app" replace />} />
    </Routes>
  );
}
