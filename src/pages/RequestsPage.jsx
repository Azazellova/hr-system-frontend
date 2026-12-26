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
import { organizationApi } from "../api/endpoints/organization.api";
import { queryKeys } from "../api/cache/queryKeys";
import PageHeader from "../components/PageHeader";
import RequestStatus from "../components/RequestStatus";
import SolarIcon from "../components/SolarIcon";
import { dateRu, fullName, requestTypeRu } from "../utils/format";

const types = [
  { value: "HIRING", label: "Приём на работу" },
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

    onError: (e) => {
      console.error("Ошибка создания заявки:", e);
      message.error(
        e.userMessage ||
        "Не удалось создать заявку"
      );
    },

    onSettled: () => {
      // Вызывается и при успехе, и при ошибке
    },
  });
  
  const type = Form.useWatch("type", form);
  const selectedDepartmentId = Form.useWatch("departmentId", form);
  const roleId = Number(session?.roleId);
  const isHr = roleId === 1;
  const canCreate = roleId === 1 || roleId === 2;
  const availableTypes = isHr
    ? types
    : types.filter((item) => ["VACATION", "SICK_LEAVE"].includes(item.value));
  const people = useQuery({
    queryKey: queryKeys.employees,
    queryFn: employeesApi.list,
    enabled: isHr && open,
  });
  const departments = useQuery({
    queryKey: queryKeys.departments,
    queryFn: organizationApi.departments,
    enabled: isHr && open && ["HIRING", "TRANSFER"].includes(type),
  });
  const positions = useQuery({
    queryKey: ["positions", selectedDepartmentId],
    queryFn: () => organizationApi.positions(selectedDepartmentId),
    enabled: isHr && open && ["HIRING", "TRANSFER", "INCREASE"].includes(type),
  });
  const submit = (v) => {
    const payload = {
      ...v,
      employeeId: isHr ? v.employeeId : session.employeeId,
      startDate: v.startDate?.format("YYYY-MM-DD"),
      endDate: v.endDate?.format("YYYY-MM-DD"),
      birthDate: v.birthDate?.format("YYYY-MM-DD"),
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
  const request = selected;
  return (
    <>
      <PageHeader
        eyebrow="КАДРОВЫЕ ПРОЦЕССЫ"
        title="Мои заявки"
        subtitle="Создавайте обращения и отслеживайте ход их рассмотрения."
        extra={
          canCreate ? (
            <Button
              type="primary"
              icon={<SolarIcon name="add-circle" />}
              onClick={() => setOpen(true)}
            >
              Новая заявка
            </Button>
          ) : null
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
          initialValues={{ type: "VACATION", employeeId: session.employeeId }}
        >
          <Form.Item
            name="type"
            label="Тип заявки"
            rules={[{ required: true }]}
          >
            <Select options={availableTypes} />
          </Form.Item>
          {isHr && type !== "HIRING" && (
            <Form.Item name="employeeId" label="Сотрудник" rules={[{ required: true }]}>
              <Select showSearch optionFilterProp="label"
                options={(people.data || []).map((p) => ({ value: p.employeeId, label: `${fullName(p)} · №${p.employeeId}` }))} />
            </Form.Item>
          )}
          {type === "HIRING" && (
            <>
              <Form.Item name="lastName" label="Фамилия" rules={[{ required: true, min: 2, max: 100 }]}>
                <Input />
              </Form.Item>
              <Form.Item name="firstName" label="Имя" rules={[{ required: true, min: 2, max: 100 }]}>
                <Input />
              </Form.Item>
              <Form.Item name="middleName" label="Отчество" rules={[{ max: 100 }]}>
                <Input />
              </Form.Item>
              <Form.Item name="birthDate" label="Дата рождения" rules={[{ required: true }]}>
                <DatePicker style={{ width: "100%" }} format="DD.MM.YYYY" />
              </Form.Item>
              <Form.Item name="phone" label="Телефон" rules={[{ required: true, pattern: /^(?:\+7|8)[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/ }]}>
                <Input placeholder="+7 900 000-00-00" />
              </Form.Item>
              <Form.Item name="email" label="Email" rules={[{ type: "email" }, { max: 150 }]}>
                <Input />
              </Form.Item>
              <Form.Item name="address" label="Адрес" rules={[{ max: 255 }]}>
                <Input />
              </Form.Item>
              <Form.Item name="workSchedule" label="График работы" rules={[{ max: 100 }]}>
                <Input placeholder="5/2" />
              </Form.Item>
              <Form.Item name="departmentId" label="Подразделение" rules={[{ required: true }]}>
                <Select options={(departments.data || []).map((d) => ({ value: d.id, label: d.name }))} />
              </Form.Item>
              <Form.Item name="positionId" label="Должность" rules={[{ required: true }]}>
                <Select disabled={!selectedDepartmentId} options={(positions.data || []).map((p) => ({ value: p.id, label: p.name }))} />
              </Form.Item>
            </>
          )}
          {type !== "HIRING" && (
            <Form.Item
              name="startDate"
              label={type === "DISMISSAL" ? "Дата увольнения" : "Дата начала"}
              rules={[{ required: true, message: "Укажите дату" }]}
            >
              <DatePicker style={{ width: "100%" }} format="DD.MM.YYYY" />
            </Form.Item>
          )}
          {type === "HIRING" && (
            <Form.Item name="startDate" label="Дата приёма" rules={[{ required: true, message: "Укажите дату приёма" }]}>
              <DatePicker style={{ width: "100%" }} format="DD.MM.YYYY" />
            </Form.Item>
          )}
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
              <Form.Item name="departmentId" label="Новое подразделение" rules={[{ required: true }]}>
                <Select options={(departments.data || []).map((d) => ({ value: d.id, label: d.name }))} />
              </Form.Item>
              <Form.Item name="positionId" label="Новая должность" rules={[{ required: true }]}>
                <Select disabled={!selectedDepartmentId} options={(positions.data || []).map((p) => ({ value: p.id, label: p.name }))} />
              </Form.Item>
            </>
          )}
          {type === "INCREASE" && (
            <Form.Item name="positionId" label="Новая должность" rules={[{ required: true }]}>
              <Select options={(positions.data || []).map((p) => ({ value: p.id, label: p.name }))} />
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
