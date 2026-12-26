import { useState } from "react";
import {
  Button,
  Card,
  Empty,
  Modal,
  Space,
  Table,
  Descriptions,
  Input,
  message,
} from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestsApi } from "../api/endpoints/requests.api";
import { authApi } from "../api/endpoints/auth.api";
import { employeesApi } from "../api/endpoints/employees.api";
import { queryKeys } from "../api/cache/queryKeys";
import PageHeader from "../components/PageHeader";
import RequestStatus from "../components/RequestStatus";
import SolarIcon from "../components/SolarIcon";
import { dateRu, fullName, requestTypeRu } from "../utils/format";
export default function HrRequestsPage() {
  const qc = useQueryClient();
  const [selected, setSelected] = useState(null);
  const [credentials, setCredentials] = useState(null);
  const query = useQuery({
    queryKey: queryKeys.requests,
    queryFn: requestsApi.list,
  });
  const people = useQuery({
    queryKey: queryKeys.employees,
    queryFn: employeesApi.list,
  });
  const decision = useMutation({
    mutationFn: ({ id, action }) =>
      action === "approve" ? requestsApi.approve(id) : requestsApi.reject(id),
    onSuccess: (data, variables) => {
      message.success(
        variables.action === "approve"
          ? "Заявка согласована"
          : "Заявка отклонена",
      );
      setSelected(data);
      if (
        variables.action === "approve" &&
        data?.type === "HIRING" &&
        data?.employeeId &&
        data?.temporaryPassword
      ) {
        setCredentials({
          login: data.accountLogin || `employee${data.employeeId}`,
          temporaryPassword: data.temporaryPassword,
        });
      } else {
        setCredentials(null);
      }
      qc.invalidateQueries({ queryKey: queryKeys.requests });
      qc.invalidateQueries({ queryKey: queryKeys.employees });
    },
    onError: (e) =>
      message.error(e.userMessage || "Не удалось обработать заявку"),
  });

  const loadCredentials = useMutation({
    mutationFn: (employeeId) => authApi.temporaryPassword(employeeId),
    onSuccess: (data, employeeId) => {
      setCredentials({
        login: data.login || selected?.accountLogin || `employee${employeeId}`,
        temporaryPassword: data.temporaryPassword,
      });
    },
    onError: (e) => {
      message.error(
        e.userMessage ||
          "Временный пароль недоступен. Возможно, сотрудник уже сменил его.",
      );
    },
  });

  const copyValue = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      message.success(`${label} скопирован`);
    } catch {
      message.error("Не удалось скопировать данные");
    }
  };
  const person = (id) =>
    fullName((people.data || []).find((p) => p.employeeId === id) || {});
  const columns = [
    { title: "Заявка", dataIndex: "id", render: (v) => <b>#{v}</b>, width: 90 },
    {
      title: "Сотрудник",
      dataIndex: "employeeId",
      render: (v, r) =>
        r.firstName
          ? [r.lastName, r.firstName, r.middleName].filter(Boolean).join(" ")
          : person(v),
    },
    { title: "Тип", dataIndex: "type", render: (v) => requestTypeRu(v) },
    { title: "Создана", dataIndex: "createdAt", render: dateRu },
    {
      title: "Статус",
      dataIndex: "status",
      render: (v) => <RequestStatus status={v} />,
    },
    {
      title: "",
      key: "action",
      align: "right",
      render: (_, r) => (
        <Button
          type="link"
          onClick={() => {
            setSelected(r);
            setCredentials(null);
            loadCredentials.reset();
          }}
        >
          Подробнее <SolarIcon name="arrow-right" />
        </Button>
      ),
    },
  ];
  return (
    <>
      <PageHeader
        eyebrow="РАБОТА С ПЕРСОНАЛОМ"
        title="Обработка заявок"
        subtitle="Проверяйте обращения сотрудников и принимайте кадровые решения."
        extra={
          <div className="date-chip">
            <SolarIcon name="inbox" />{" "}
            {
              (query.data || []).filter(
                (r) => r.status === "PENDING_HR" || r.status === "PENDING",
              ).length
            }{" "}
            ожидают решения
          </div>
        }
      />
      <Card className="content-card table-card">
        {query.data?.length ? (
          <Table
            rowKey="id"
            columns={columns}
            dataSource={query.data}
            loading={query.isLoading}
            pagination={{ pageSize: 10, showSizeChanger: false }}
            onRow={(record) => ({
              onClick: () => {
                setSelected(record);
                setCredentials(null);
                loadCredentials.reset();
              },
              style: { cursor: "pointer" },
            })}
          />
        ) : (
          <Empty description="Заявок пока нет" />
        )}
      </Card>
      <Modal
        title={`Заявка №${selected?.id || ""}`}
        open={!!selected}
        onCancel={() => {
          setSelected(null);
          setCredentials(null);
          loadCredentials.reset();
        }}
        footer={
          selected?.status === "PENDING_HR" ||
          selected?.status === "PENDING" ? (
            <Space>
              <Button
                danger
                onClick={() =>
                  decision.mutate({ id: selected.id, action: "reject" })
                }
                loading={decision.isPending}
              >
                Отклонить
              </Button>
              <Button
                type="primary"
                onClick={() =>
                  decision.mutate({ id: selected.id, action: "approve" })
                }
                loading={decision.isPending}
              >
                Согласовать
              </Button>
            </Space>
          ) : (
            <Button
              onClick={() => {
                setSelected(null);
                setCredentials(null);
                loadCredentials.reset();
              }}
            >
              Закрыть
            </Button>
          )
        }
      >
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Сотрудник">
            {selected?.firstName
              ? [selected.lastName, selected.firstName, selected.middleName]
                  .filter(Boolean)
                  .join(" ")
              : person(selected?.employeeId)}
          </Descriptions.Item>
          <Descriptions.Item label="Тип обращения">
            {requestTypeRu(selected?.type)}
          </Descriptions.Item>
          <Descriptions.Item label="Дата создания">
            {dateRu(selected?.createdAt)}
          </Descriptions.Item>
          <Descriptions.Item label="Период">
            {selected?.startDate
              ? `${dateRu(selected.startDate)}${selected.endDate ? ` — ${dateRu(selected.endDate)}` : ""}`
              : "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Основание">
            {selected?.reason || "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Статус">
            <RequestStatus status={selected?.status} />
          </Descriptions.Item>
          <Descriptions.Item label="Решение руководителя">
            {selected?.managerDecisionBy
              ? `Сотрудник №${selected.managerDecisionBy} · ${dateRu(selected.managerDecisionAt)}`
              : "Ожидает согласования"}
          </Descriptions.Item>
          {selected?.type === "HIRING" &&
            selected?.status === "COMPLETED" &&
            selected?.employeeId && (
              <Descriptions.Item label="Учётная запись сотрудника">
                <Space direction="vertical" style={{ width: "100%" }}>
                  <div>
                    Сотрудник №{selected.employeeId} принят на работу.
                  </div>
                  {credentials ? (
                    <>
                      <Space.Compact style={{ width: "100%" }}>
                        <Input value={credentials.login} readOnly />
                        <Button
                          onClick={() => copyValue(credentials.login, "Логин")}
                        >
                          Копировать
                        </Button>
                      </Space.Compact>
                      <Space.Compact style={{ width: "100%" }}>
                        <Input.Password
                          value={credentials.temporaryPassword}
                          readOnly
                          visibilityToggle
                        />
                        <Button
                          onClick={() =>
                            copyValue(
                              credentials.temporaryPassword,
                              "Временный пароль",
                            )
                          }
                        >
                          Копировать
                        </Button>
                      </Space.Compact>
                      <span className="muted-text">
                        Передайте данные сотруднику. После смены временного
                        пароля он больше не будет доступен HR.
                      </span>
                    </>
                  ) : (
                    <Button
                      type="primary"
                      loading={loadCredentials.isPending}
                      onClick={() =>
                        loadCredentials.mutate(selected.employeeId)
                      }
                    >
                      Показать логин и временный пароль
                    </Button>
                  )}
                </Space>
              </Descriptions.Item>
            )}
        </Descriptions>
      </Modal>
    </>
  );
}
