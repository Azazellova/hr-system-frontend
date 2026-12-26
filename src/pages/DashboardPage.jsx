import {
  Alert,
  Button,
  Card,
  Col,
  Empty,
  Row,
  Skeleton,
  Table,
  Tag,
} from "antd";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { employeesApi } from "../api/endpoints/employees.api";
import { requestsApi } from "../api/endpoints/requests.api";
import { documentsApi } from "../api/endpoints/documents.api";
import { queryKeys } from "../api/cache/queryKeys";
import PageHeader from "../components/PageHeader";
import AbsencePeriods from "../components/AbsencePeriods";
import RequestStatus from "../components/RequestStatus";
import SolarIcon from "../components/SolarIcon";
import { dateRu, fullName, requestTypeRu } from "../utils/format";

export default function DashboardPage({ session, employee }) {
  const nav = useNavigate();
  const hr = Number(session.roleId) === 1;
  const req = useQuery({
    queryKey: hr ? queryKeys.requests : queryKeys.employeeRequests(session.employeeId),
    queryFn: () =>
      hr ? requestsApi.list() : requestsApi.byEmployee(session.employeeId),
  });
  const people = useQuery({
    queryKey: queryKeys.employees,
    queryFn: employeesApi.list,
    enabled: hr,
  });
  const docs = useQuery({
    queryKey: queryKeys.documents(session.employeeId),
    queryFn: () => documentsApi.byEmployee(session.employeeId),
  });
  const columns = [
    {
      title: "Тип заявки",
      dataIndex: "type",
      render: (v) => <b>{requestTypeRu(v)}</b>,
    },
    { title: "Дата", dataIndex: "createdAt", render: dateRu },
    {
      title: "Статус",
      dataIndex: "status",
      render: (v) => <RequestStatus status={v} />,
    },
  ];
  const list = (req.data || []).slice(0, 5);
  return (
    <>
      <PageHeader
        eyebrow="ПАНЕЛЬ УПРАВЛЕНИЯ"
        title={`Добрый день, ${employee?.firstName || "коллега"}!`}
        subtitle="Здесь собрана актуальная информация о вашей работе и кадровых процессах."
        extra={
          <div className="date-chip">
            <SolarIcon name="calendar" size={17} />
            {new Date().toLocaleDateString("ru-RU", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>
        }
      />
      {hr && (
        <Alert
          className="welcome-alert"
          showIcon
          type="success"
          message="Рабочее пространство HR"
          description="Вы можете управлять карточками сотрудников, обрабатывать кадровые заявки и контролировать документы."
        />
      )}
      <Row gutter={[16, 16]} className="metric-row">
        <Col xs={24} sm={12} xl={hr ? 6 : 8}>
          <Card className="metric-card">
            <div className="metric-top">
              <span>Мои заявки</span>
              <span className="metric-icon green">
                <SolarIcon name="clipboard-list" size={21} />
              </span>
            </div>
            <div className="metric-value">
              {req.isLoading ? "—" : (req.data || []).length}
            </div>
            <div className="metric-foot">Всего зарегистрировано</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={hr ? 6 : 8}>
          <Card className="metric-card">
            <div className="metric-top">
              <span>На рассмотрении</span>
              <span className="metric-icon amber">
                <SolarIcon name="hourglass" size={21} />
              </span>
            </div>
            <div className="metric-value">
              {req.isLoading
                ? "—"
                : (req.data || []).filter((x) => x.status === "PENDING").length}
            </div>
            <div className="metric-foot">Ожидают решения</div>
          </Card>
        </Col>
        <Col xs={24} sm={12} xl={hr ? 6 : 8}>
          <Card className="metric-card">
            <div className="metric-top">
              <span>Мои документы</span>
              <span className="metric-icon purple">
                <SolarIcon name="folder-with-files" size={21} />
              </span>
            </div>
            <div className="metric-value">
              {docs.isLoading ? "—" : (docs.data || []).length}
            </div>
            <div className="metric-foot">Доступно в профиле</div>
          </Card>
        </Col>
        {hr && (
          <Col xs={24} sm={12} xl={6}>
            <Card className="metric-card">
              <div className="metric-top">
                <span>Сотрудники</span>
                <span className="metric-icon dark">
                  <SolarIcon name="users-group-rounded" size={21} />
                </span>
              </div>
              <div className="metric-value">
                {people.isLoading ? "—" : (people.data || []).length}
              </div>
              <div className="metric-foot">В кадровой системе</div>
            </Card>
          </Col>
        )}
      </Row>
      <AbsencePeriods
        requests={req.data}
        hidePast
        title={hr ? "Кто в отпуске или болеет" : "Мои отпуска и больничные"}
        nameOf={hr ? (id) => fullName((people.data || []).find((p) => p.employeeId === id) || {}) : undefined}
      />
      <Row gutter={[18, 18]} className="dashboard-grid">
        <Col xs={24} xl={16}>
          <Card
            className="content-card"
            title={
              <div className="card-title">
                <div>
                  <b>Последние заявки</b>
                  <span>Статус ваших кадровых обращений</span>
                </div>
                <Button type="link" onClick={() => nav("/app/requests")}>
                  Все заявки <SolarIcon name="arrow-right" />
                </Button>
              </div>
            }
          >
            {req.isLoading ? (
              <Skeleton active />
            ) : list.length ? (
              <Table
                rowKey="id"
                columns={columns}
                dataSource={list}
                pagination={false}
                size="middle"
              />
            ) : (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="Заявок пока нет"
              />
            )}
          </Card>
        </Col>
        <Col xs={24} xl={8}>
          <Card className="content-card quick-card" title="Быстрые действия">
            <button
              className="quick-action"
              onClick={() => nav("/app/requests")}
            >
              <span className="quick-action-icon">
                <SolarIcon name="document-add" size={21} />
              </span>
              <span>
                <b>Создать заявку</b>
                <small>Отпуск, больничный или перевод</small>
              </span>
              <SolarIcon name="alt-arrow-right" />
            </button>
            <button
              className="quick-action"
              onClick={() => nav("/app/documents")}
            >
              <span className="quick-action-icon">
                <SolarIcon name="folder-open" size={21} />
              </span>
              <span>
                <b>Мои документы</b>
                <small>Просмотр кадровых документов</small>
              </span>
              <SolarIcon name="alt-arrow-right" />
            </button>
            <button
              className="quick-action"
              onClick={() => nav("/app/profile")}
            >
              <span className="quick-action-icon">
                <SolarIcon name="user-id" size={21} />
              </span>
              <span>
                <b>Личные данные</b>
                <small>Информация о сотруднике</small>
              </span>
              <SolarIcon name="alt-arrow-right" />
            </button>
          </Card>
        </Col>
      </Row>
    </>
  );
}
