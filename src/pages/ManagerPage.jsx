import { useState } from "react";
import {
  Button,
  Card,
  Descriptions,
  Empty,
  message,
  Modal,
  Space,
  Table,
} from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestsApi } from "../api/endpoints/requests.api";
import { employeesApi } from "../api/endpoints/employees.api";
import { queryKeys } from "../api/cache/queryKeys";
import PageHeader from "../components/PageHeader";
import RequestStatus from "../components/RequestStatus";
import SolarIcon from "../components/SolarIcon";
import { dateRu, requestTypeRu } from "../utils/format";

export default function ManagerPage() {
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState(null);
  const query = useQuery({
    queryKey: queryKeys.managerRequests,
    queryFn: requestsApi.managerPending,
  });
  const people = useQuery({
    queryKey: queryKeys.employees,
    queryFn: employeesApi.list,
  });
  const detail = useQuery({
    queryKey: ["request", selected?.id],
    queryFn: () => requestsApi.get(selected.id),
    enabled: !!selected?.id,
  });
  const personName = (id) => {
    const p = (people.data || []).find(
      (item) => Number(item.employeeId) === Number(id),
    );
    return p
      ? [p.lastName, p.firstName, p.middleName].filter(Boolean).join(" ")
      : `Сотрудник №${id || "—"}`;
  };
  const request = detail.data || selected;
  const decision = useMutation({
    mutationFn: ({ id, action }) =>
      action === "approve"
        ? requestsApi.managerApprove(id)
        : requestsApi.managerReject(id),
    onSuccess: () => {
      message.success(
        "Решение руководителя сохранено. Заявка передана в отдел кадров.",
      );
      setSelected(null);
      queryClient.invalidateQueries({ queryKey: queryKeys.managerRequests });
      queryClient.invalidateQueries({ queryKey: queryKeys.requests });
    },
    onError: (error) =>
      message.error(error.userMessage || "Не удалось обработать заявку"),
  });
  const columns = [
    {
      title: "Заявка",
      dataIndex: "id",
      width: 90,
      render: (id) => <b>#{id}</b>,
    },
    {
      title: "Сотрудник",
      dataIndex: "employeeId",
      render: (id, row) =>
        row.firstName
          ? [row.lastName, row.firstName, row.middleName]
              .filter(Boolean)
              .join(" ")
          : `Сотрудник №${id || "—"}`,
    },
    { title: "Тип", dataIndex: "type", render: requestTypeRu },
    { title: "Создана", dataIndex: "createdAt", render: dateRu },
    {
      title: "Статус",
      dataIndex: "status",
      render: (status) => <RequestStatus status={status} />,
    },
    {
      title: "",
      key: "action",
      align: "right",
      render: (_, row) => (
        <Button type="link" onClick={() => setSelected(row)}>
          Подробнее <SolarIcon name="arrow-right" />
        </Button>
      ),
    },
  ];
  return (
    <>
      <PageHeader
        eyebrow="СОГЛАСОВАНИЕ"
        title="Заявки подразделения"
        subtitle="Проверьте обращения сотрудников и передайте согласованные заявки в отдел кадров."
        extra={
          <div className="date-chip">
            <SolarIcon name="inbox" /> {query.data?.length || 0} ожидают решения
          </div>
        }
      />
      <Card className="content-card table-card">
        {query.isError ? (
          <Empty
            description={
              query.error?.userMessage || "Не удалось загрузить заявки"
            }
          />
        ) : query.data?.length ? (
          <Table
            rowKey="id"
            columns={columns}
            dataSource={query.data}
            loading={query.isLoading}
            pagination={{ pageSize: 10, showSizeChanger: false }}
            onRow={(record) => ({
              onClick: () => setSelected(record),
              style: { cursor: "pointer" },
            })}
          />
        ) : (
          <Empty description="Заявок на согласование пока нет" />
        )}
      </Card>
      <Modal
        title={`Заявка №${selected?.id || ""}`}
        open={!!selected}
        onCancel={() => setSelected(null)}
        footer={
          request?.status === "PENDING_MANAGER" ? (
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
            <Button onClick={() => setSelected(null)}>Закрыть</Button>
          )
        }
      >
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Кто подал заявку">
            {request?.firstName
              ? [request.lastName, request.firstName, request.middleName]
                  .filter(Boolean)
                  .join(" ")
              : personName(request?.employeeId)}{" "}
            · сотрудник №{request?.employeeId || "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Тип обращения">
            {requestTypeRu(request?.type)}
          </Descriptions.Item>
          <Descriptions.Item label="Подразделение">
            {request?.departmentId || "По текущему подразделению сотрудника"}
          </Descriptions.Item>
          <Descriptions.Item label="Дата создания">
            {dateRu(request?.createdAt)}
          </Descriptions.Item>
          <Descriptions.Item label="Период">
            {request?.startDate
              ? `${dateRu(request.startDate)}${request.endDate ? ` — ${dateRu(request.endDate)}` : ""}`
              : "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Основание">
            {request?.reason || "—"}
          </Descriptions.Item>
          <Descriptions.Item label="Статус">
            <RequestStatus status={request?.status} />
          </Descriptions.Item>
          {request?.managerDecisionBy && (
            <Descriptions.Item label="Решение руководителя">
              {personName(request.managerDecisionBy)} ·{" "}
              {dateRu(request.managerDecisionAt)}
            </Descriptions.Item>
          )}
          {request?.hrDecisionBy && (
            <Descriptions.Item label="Решение HR">
              {personName(request.hrDecisionBy)} ·{" "}
              {dateRu(request.hrDecisionAt)}
            </Descriptions.Item>
          )}
          {request?.managerComment && (
            <Descriptions.Item label="Комментарий руководителя">
              {request.managerComment}
            </Descriptions.Item>
          )}
          {request?.hrComment && (
            <Descriptions.Item label="Комментарий HR">
              {request.hrComment}
            </Descriptions.Item>
          )}
        </Descriptions>
      </Modal>
    </>
  );
}
