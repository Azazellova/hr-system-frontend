import { useState } from "react";
import {
  Button,
  Card,
  Empty,
  Form,
  Input,
  DatePicker,
  Select,
  Table,
  Modal,
  message,
  Descriptions,
} from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { requestsApi } from "../api/endpoints/requests.api";
import { employeesApi } from "../api/endpoints/employees.api";
import { queryKeys } from "../api/cache/queryKeys";
import PageHeader from "../components/PageHeader";
import RequestStatus from "../components/RequestStatus";
import SolarIcon from "../components/SolarIcon";
import { dateRu, fullName, requestTypeRu } from "../utils/format";

const types = [
  { value: "VACATION", label: "Отпуск" },
  { value: "SICK_LEAVE", label: "Больничный" },
  { value: "TRANSFER", label: "Перевод" },
  { value: "INCREASE", label: "Повышение" },
  { value: "DISMISSAL", label: "Увольнение" },
];
export default function RequestsPage({ session }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const [form] = Form.useForm();
  const qc = useQueryClient();
  const query = useQuery({
    queryKey: queryKeys.employeeRequests(session.employeeId),
    queryFn: () => requestsApi.byEmployee(session.employeeId),
  });
  const employee = useQuery({
    queryKey: queryKeys.employee(session.employeeId),
    queryFn: () => employeesApi.get(session.employeeId),
  });
  const detail = useQuery({
    queryKey: ["request", selected?.id],
    queryFn: () => requestsApi.get(selected.id),
    enabled: !!selected?.id,
  });
  const create = useMutation({
    mutationFn: ({ type, payload }) => requestsApi.create(type, payload),
    onSuccess: () => {
      message.success("Заявка отправлена");
      setOpen(false);
      form.resetFields();
      qc.invalidateQueries({
        queryKey: queryKeys.employeeRequests(session.employeeId),
      });
      qc.invalidateQueries({ queryKey: queryKeys.requests });
    },
    onError: (e) => message.error(e.userMessage || "Не удалось создать заявку"),
  });
  const type = Form.useWatch("type", form);
  const submit = (v) => {
    const payload = {
      employeeId: session.employeeId,
      reason: v.reason,
      startDate: v.startDate?.format("YYYY-MM-DD"),
      endDate: v.endDate?.format("YYYY-MM-DD"),
      ...(v.departmentId ? { departmentId: Number(v.departmentId) } : {}),
      ...(v.positionId ? { positionId: Number(v.positionId) } : {}),
    };
    create.mutate({ type: v.type, payload });
  };
  const columns = [
    { title: "№", dataIndex: "id", width: 70, render: (v) => <b>#{v}</b> },
    {
      title: "Тип обращения",
      dataIndex: "type",
      render: (v) => <b>{requestTypeRu(v)}</b>,
    },
    { title: "Дата создания", dataIndex: "createdAt", render: dateRu },
    {
      title: "Период",
      render: (r) =>
        r.startDate
          ? `${dateRu(r.startDate)}${r.endDate ? ` — ${dateRu(r.endDate)}` : ""}`
          : "—",
    },
    {
      title: "Статус",
      dataIndex: "status",
      render: (v) => <RequestStatus status={v} />,
    },
    {
      title: "",
      render: (_, r) => (
        <Button type="link" onClick={() => setSelected(r)}>
          Подробнее <SolarIcon name="arrow-right" />
        </Button>
      ),
    },
  ];
  const request = detail.data || selected;
  return (
    <>
      <PageHeader
        eyebrow="КАДРОВЫЕ ПРОЦЕССЫ"
        title="Мои заявки"
        subtitle="Создавайте обращения и отслеживайте ход их рассмотрения."
        extra={
          <Button
            type="primary"
            icon={<SolarIcon name="add-circle" />}
            onClick={() => setOpen(true)}
          >
            Новая заявка
          </Button>
        }
      />
      <Card className="content-card table-card">
        {query.data?.length ? (
          <Table
            rowKey="id"
            columns={columns}
            dataSource={query.data}
            loading={query.isLoading}
            pagination={{ pageSize: 8, showSizeChanger: false }}
            onRow={(record) => ({
              onClick: () => setSelected(record),
              style: { cursor: "pointer" },
            })}
          />
        ) : (
          <Empty description="У вас пока нет заявок" />
        )}
      </Card>
      <Modal
        title={`Заявка №${request?.id || ""}`}
        open={!!selected}
        onCancel={() => setSelected(null)}
        footer={<Button onClick={() => setSelected(null)}>Закрыть</Button>}
        confirmLoading={detail.isLoading}
      >
        <Descriptions column={1} bordered size="small">
          <Descriptions.Item label="Кто подал заявку">
            {fullName(employee.data || {})} · сотрудник №{session.employeeId}
          </Descriptions.Item>
          <Descriptions.Item label="Тип обращения">
            {requestTypeRu(request?.type)}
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
              Сотрудник №{request.managerDecisionBy} ·{" "}
              {dateRu(request.managerDecisionAt)}
            </Descriptions.Item>
          )}
          {request?.hrDecisionBy && (
            <Descriptions.Item label="Решение HR">
              Сотрудник №{request.hrDecisionBy} · {dateRu(request.hrDecisionAt)}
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
      <Modal
        title="Новая кадровая заявка"
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText="Отправить заявку"
        confirmLoading={create.isPending}
        destroyOnClose
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={submit}
          initialValues={{ type: "VACATION" }}
        >
          <Form.Item
            name="type"
            label="Тип заявки"
            rules={[{ required: true }]}
          >
            <Select options={types} />
          </Form.Item>
          <Form.Item
            name="startDate"
            label="Дата начала"
            rules={[{ required: true, message: "Укажите дату" }]}
          >
            <DatePicker style={{ width: "100%" }} format="DD.MM.YYYY" />
          </Form.Item>
          {["VACATION", "SICK_LEAVE"].includes(type) && (
            <Form.Item
              name="endDate"
              label="Дата окончания"
              rules={[{ required: true, message: "Укажите дату окончания" }]}
            >
              <DatePicker style={{ width: "100%" }} format="DD.MM.YYYY" />
            </Form.Item>
          )}
          {type === "TRANSFER" && (
            <>
              <Form.Item
                name="departmentId"
                label="ID нового подразделения"
                rules={[{ required: true }]}
              >
                <Input type="number" />
              </Form.Item>
              <Form.Item
                name="positionId"
                label="ID новой должности"
                rules={[{ required: true }]}
              >
                <Input type="number" />
              </Form.Item>
            </>
          )}
          {type === "INCREASE" && (
            <Form.Item
              name="positionId"
              label="ID новой должности"
              rules={[{ required: true }]}
            >
              <Input type="number" />
            </Form.Item>
          )}
          <Form.Item
            name="reason"
            label="Основание"
            rules={[
              { required: true, message: "Укажите основание" },
              { max: 500, message: "Не более 500 символов" },
            ]}
          >
            <Input.TextArea rows={4} placeholder="Опишите причину обращения" />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
