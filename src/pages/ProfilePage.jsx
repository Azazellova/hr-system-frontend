import { useMemo } from "react";
import { Card, Col, Row, Skeleton, Tag, Alert } from "antd";
import { useQuery } from "@tanstack/react-query";
import PageHeader from "../components/PageHeader";
import AbsencePeriods from "../components/AbsencePeriods";
import RequestStatus from "../components/RequestStatus";
import { requestsApi } from "../api/endpoints/requests.api";
import { queryKeys } from "../api/cache/queryKeys";
import { dateRu, fullName } from "../utils/format";

const isApproved = (status) =>
  ["APPROVED", "COMPLETED"].includes(String(status || "").toUpperCase());
const isCurrentPeriod = (request) => {
  const today = new Date();
  const start = request.startDate
    ? new Date(`${request.startDate}T00:00:00`)
    : null;
  const end = request.endDate ? new Date(`${request.endDate}T23:59:59`) : null;
  return (!start || start <= today) && (!end || end >= today);
};
const employmentLabel = (employee, activeLeave) => {
  const status = String(employee?.employmentStatus || "").toUpperCase();
  if (
    status === "DISMISSED" ||
    status === "FIRED" ||
    status === "TERMINATED" ||
    employee?.isActive === false
  )
    return "Не работает";
  if (activeLeave?.type === "VACATION") return "Не работает";
  if (activeLeave?.type === "SICK_LEAVE") return "Не работает";
  if (["ON_LEAVE", "SICK_LEAVE", "VACATION", "NOT_WORKING"].includes(status))
    return "Не работает";
  return "Работает";
};

function Field({ label, children }) {
  return (
    <div className="profile-field">
      <span>{label}</span>
      <b>{children || "—"}</b>
    </div>
  );
}

export default function ProfilePage({ employee, loading }) {
  const requests = useQuery({
    queryKey: queryKeys.employeeRequests(employee?.employeeId),
    queryFn: () => requestsApi.byEmployee(employee.employeeId),
    enabled: !!employee?.employeeId,
  });
  const activeLeave = useMemo(
    () =>
      (requests.data || [])
        .filter(
          (r) =>
            ["VACATION", "SICK_LEAVE"].includes(r.type) &&
            isApproved(r.status) &&
            isCurrentPeriod(r),
        )
        .sort(
          (a, b) =>
            new Date(b.startDate || b.createdAt) -
            new Date(a.startDate || a.createdAt),
        )[0],
    [requests.data],
  );

  if (loading) return <Skeleton active />;
  const statusText = employmentLabel(employee, activeLeave);
  const leaveLabel =
    activeLeave?.type === "VACATION"
      ? "В отпуске"
      : activeLeave?.type === "SICK_LEAVE"
        ? "На больничном"
        : null;

  return (
    <>
      <PageHeader
        eyebrow="ЛИЧНЫЙ КАБИНЕТ"
        title="Мои данные"
        subtitle="Личная информация и сведения о трудоустройстве."
      />
      {leaveLabel && (
        <Alert
          className="profile-status-alert"
          type="info"
          showIcon
          message={`${leaveLabel}${activeLeave.endDate ? ` до ${dateRu(activeLeave.endDate)}` : ""}`}
          description="Период подтверждён кадровой заявкой."
        />
      )}
      <Row gutter={[18, 18]}>
        <Col xs={24} xl={8}>
          <Card className="profile-card">
            <div className="profile-avatar">
              {(employee?.firstName || "С")[0]}
              {(employee?.lastName || "")[0]}
            </div>
            <h2>{fullName(employee)}</h2>
            <div className="profile-role">
              {employee?.positionName ||
                `Сотрудник №${employee?.employeeId || "—"}`}
            </div>
            <Tag color={statusText === "Работает" ? "green" : "default"}>
              {statusText}
            </Tag>
            <div className="profile-id">
              Табельный номер <b>#{employee?.employeeId || "—"}</b>
            </div>
          </Card>
        </Col>
        <Col xs={24} xl={16}>
          <Card
            className="content-card profile-questionnaire"
            title="Личная информация"
          >
            <div className="profile-fields">
              <Field label="Фамилия, имя, отчество">{fullName(employee)}</Field>
              <Field label="Дата рождения">{dateRu(employee?.birthDate)}</Field>
              <Field label="Электронная почта">{employee?.email}</Field>
              <Field label="Телефон">{employee?.phone}</Field>
              <Field label="Адрес">{employee?.address}</Field>
            </div>
          </Card>
          <Card
            className="content-card profile-questionnaire"
            title="Трудоустройство"
            style={{ marginTop: 18 }}
          >
            <div className="profile-fields">
              <Field label="Подразделение">
                {employee?.departmentName ||
                  (employee?.departmentId
                    ? `ID ${employee.departmentId}`
                    : "—")}
              </Field>
              <Field label="Должность">
                {employee?.positionName ||
                  (employee?.positionId ? `ID ${employee.positionId}` : "—")}
              </Field>
              <Field label="Дата приёма">
                {dateRu(employee?.employmentDate)}
              </Field>
              <Field label="График работы">{employee?.workSchedule}</Field>
              <Field label="Статус работы">{statusText}</Field>
              {activeLeave && (
                <Field label="Период отсутствия">{`${dateRu(activeLeave.startDate)} — ${dateRu(activeLeave.endDate)}`}</Field>
              )}
            </div>
          </Card>
          <AbsencePeriods requests={requests.data} title="Отпуска и больничные" />
        </Col>
      </Row>
    </>
  );
}
