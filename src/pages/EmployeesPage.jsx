import { useMemo, useState } from "react";
import {
  Button,
  Card,
  Empty,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
  message,
} from "antd";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { employeesApi } from "../api/endpoints/employees.api";
import { authApi } from "../api/endpoints/auth.api";
import { requestsApi } from "../api/endpoints/requests.api";
import { organizationApi } from "../api/endpoints/organization.api";
import { queryKeys } from "../api/cache/queryKeys";
import PageHeader from "../components/PageHeader";
import SolarIcon from "../components/SolarIcon";
import { absencesOf, absenceText } from "../utils/absence";
import { dateRu, fullName } from "../utils/format";
export default function EmployeesPage() {
  const qc = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState("");
  const [credentials, setCredentials] = useState(null);
  const [form] = Form.useForm();
  const isHr = Number(JSON.parse(sessionStorage.getItem("hr_session") || "null")?.roleId) === 1;
  const [issued, setIssued] = useState(null);
  const people = useQuery({
    queryKey: queryKeys.employees,
    queryFn: employeesApi.list,
  });
  const requests = useQuery({
    queryKey: queryKeys.requests,
    queryFn: requestsApi.list,
  });
  const depts = useQuery({
    queryKey: queryKeys.departments,
    queryFn: organizationApi.departments,
  });
  const positions = useQuery({
    queryKey: queryKeys.positions(),
    queryFn: () => organizationApi.positions(),
  });
  const update = useMutation({
    mutationFn: ({ id, payload }) =>
      id ? employeesApi.update(id, payload) : employeesApi.create(payload),
    onSuccess: (saved, { id }) => {
      message.success("Карточка сотрудника сохранена");
      if (!id && isHr) createAccount.mutate(saved.employeeId);
      if (!id && !isHr) message.info("Учётную запись для нового сотрудника может создать только HR");
      setEditing(null);
      qc.invalidateQueries({ queryKey: queryKeys.employees });
    },
    onError: (e) => message.error(e.userMessage || "Ошибка сохранения"),
  });
  const createAccount = useMutation({
    mutationFn: (employeeId) =>
      authApi.createAccount({ employeeId, roleId: 2, login: `employee${employeeId}` }),
    onSuccess: (data) => setIssued(data),
    onError: (e) => message.error(`Учётная запись не создана: ${e.userMessage}`),
  });
  const status = useMutation({
    mutationFn: ({ id, active }) => employeesApi.changeStatus(id, active),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.employees }),
    onError: (e) =>
      message.error(e.userMessage || "Не удалось изменить статус"),
  });
  const loadCredentials = useMutation({
    mutationFn: (employeeId) => authApi.temporaryPassword(employeeId),
    onSuccess: (data, employeeId) => {
      setCredentials({
        login: data.login || `employee${employeeId}`,
        temporaryPassword: data.temporaryPassword,
      });
    },
    onError: (e) =>
      message.error(
        e.userMessage ||
          "Временный пароль недоступен. Возможно, сотрудник уже сменил его.",
      ),
  });
  const copyValue = async (value, label) => {
    try {
      await navigator.clipboard.writeText(value);
      message.success(`${label} скопирован`);
    } catch {
      message.error("Не удалось скопировать данные");
    }
  };
  const filtered = useMemo(
    () =>
      (people.data || []).filter(
        (p) =>
          fullName(p).toLowerCase().includes(search.toLowerCase()) ||
          String(p.employeeId).includes(search),
      ),
    [people.data, search],
  );
  const open = (p) => {
    setEditing(p || {});
    setCredentials(null);
    loadCredentials.reset();
    form.setFieldsValue(
      p
        ? { ...p }
        : { isActive: true, workSchedule: "5/2", employmentStatus: "ACTIVE" },
    );
  };
  const workStatus = (person) => {
    const raw = String(person.employmentStatus || "").toUpperCase();
    const inactive =
      [
        "DISMISSED",
        "FIRED",
        "TERMINATED",
        "ON_LEAVE",
        "VACATION",
        "SICK_LEAVE",
        "NOT_WORKING",
      ].includes(raw) || person.isActive === false;
    const activeLeave = (requests.data || []).some(
      (r) =>
        Number(r.employeeId) === Number(person.employeeId) &&
        ["VACATION", "SICK_LEAVE"].includes(r.type) &&
        ["APPROVED", "COMPLETED"].includes(r.status) &&
        (!r.startDate || new Date(`${r.startDate}T00:00:00`) <= new Date()) &&
        (!r.endDate || new Date(`${r.endDate}T23:59:59`) >= new Date()),
    );
    return inactive || activeLeave ? "Не работает" : "Работает";
  };
  const columns = [
    {
      title: "Сотрудник",
      dataIndex: "lastName",
      render: (_, r) => (
        <div className="employee-cell">
          <div className="employee-mini-avatar">
            {(r.firstName || "С")[0]}
            {(r.lastName || "")[0]}
          </div>
          <div>
            <b>{fullName(r)}</b>
            <small>{r.email || "Нет email"}</small>
          </div>
        </div>
      ),
    },
    {
      title: "Подразделение",
      dataIndex: "departmentId",
      render: (v) =>
        depts.data?.find((d) => d.id === v)?.name || `ID ${v || "—"}`,
    },
    { title: "Дата приёма", dataIndex: "employmentDate", render: dateRu },
    {
      title: "Статус",
      render: (_, r) => (
        <Tag color={workStatus(r) === "Работает" ? "green" : "default"}>
          {workStatus(r)}
        </Tag>
      ),
    },
    {
      title: "Отсутствие",
      render: (_, r) => {
        const next = absencesOf(requests.data).find(
          (a) => a.employeeId === r.employeeId && a.phase !== "past");
        return next ? absenceText(next) : "—";
      },
    },
    {
      title: "Доступ",
      dataIndex: "isActive",
      render: (v, r) => (
        <Switch
          size="small"
          checked={!!v}
          onChange={(active) => status.mutate({ id: r.employeeId, active })}
        />
      ),
    },
    {
      title: "",
      key: "edit",
      render: (_, r) => (
        <Button
          type="text"
          icon={<SolarIcon name="pen" />}
          onClick={() => open(r)}
        />
      ),
    },
  ];
  const submit = (v) => {
    const payload = {
      ...v,
      departmentId: v.departmentId == null || v.departmentId === "" ? null : Number(v.departmentId),
      positionId: v.positionId == null || v.positionId === "" ? null : Number(v.positionId),
      middleName: v.middleName || "",
      birthDate: v.birthDate || "",
      phone: v.phone || "",
      email: v.email || "",
      address: v.address || "",
      employmentDate: v.employmentDate || "",
      dismissalDate: v.dismissalDate || "",
      employmentStatus: v.employmentStatus || "",
      workSchedule: v.workSchedule || "",
      isActive: Boolean(v.isActive),
    };
    update.mutate({ id: editing?.employeeId, payload });
  };
  return (
    <>
      <PageHeader
        eyebrow="АДМИНИСТРИРОВАНИЕ"
        title="Сотрудники"
        subtitle="Единый реестр персонала. Просмотр и редактирование карточек."
        extra={
          <Button
            type="primary"
            icon={<SolarIcon name="user-plus" />}
            onClick={() => open(null)}
          >
            Добавить сотрудника
          </Button>
        }
      />
      <Card className="content-card table-card">
        <div className="table-toolbar">
          <Input
            allowClear
            prefix={<SolarIcon name="magnifer" />}
            placeholder="Поиск по имени или табельному номеру"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ maxWidth: 360 }}
          />
          <span className="muted-count">Всего: {filtered.length}</span>
        </div>
        {filtered.length ? (
          <Table
            rowKey="employeeId"
            columns={columns}
            dataSource={filtered}
            loading={people.isLoading}
            pagination={{ pageSize: 8, showSizeChanger: false }}
            scroll={{ x: 1000 }}
          />
        ) : (
          <Empty description="Сотрудники не найдены" />
        )}
      </Card>
      <Modal
        title={
          editing?.employeeId
            ? `Редактирование сотрудника №${editing.employeeId}`
            : "Новый сотрудник"
        }
        open={editing !== null}
        onCancel={() => {
          setEditing(null);
          setCredentials(null);
          loadCredentials.reset();
        }}
        onOk={() => form.submit()}
        okText="Сохранить"
        confirmLoading={update.isPending}
        width={680}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={submit}>
          <div className="form-grid">
            <Form.Item
              name="lastName"
              label="Фамилия"
              rules={[
                { required: true, min: 2, max: 100 },
                { pattern: /^[\p{L}\p{M}][\p{L}\p{M}'’\- ]*[\p{L}\p{M}]$/u, message: "Введите корректную фамилию" },
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item
              name="firstName"
              label="Имя"
              rules={[
                { required: true, min: 2, max: 100 },
                { pattern: /^[\p{L}\p{M}][\p{L}\p{M}'’\- ]*[\p{L}\p{M}]$/u, message: "Введите корректное имя" },
              ]}
            >
              <Input />
            </Form.Item>
            <Form.Item name="middleName" label="Отчество" rules={[
              { max: 100 },
              { pattern: /^$|^[\p{L}\p{M}][\p{L}\p{M}'’\- ]*[\p{L}\p{M}]$/u, message: "Введите корректное отчество" },
            ]}>
              <Input />
            </Form.Item>
            <Form.Item name="birthDate" label="Дата рождения">
              <Input type="date" />
            </Form.Item>
            <Form.Item name="phone" label="Телефон" rules={[
              { required: true, message: "Укажите телефон" },
              { pattern: /^(?:\+7|8)[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/, message: "Введите телефон в формате +7 или 8" },
            ]}>
              <Input placeholder="+7 900 000-00-00" />
            </Form.Item>
            <Form.Item name="email" label="Email" rules={[{ type: "email" }, { max: 150 }]}>
              <Input type="email" />
            </Form.Item>
            <Form.Item name="address" label="Адрес" rules={[{ max: 255 }, { pattern: /^[^\x00-\x1F\x7F]*$/, message: "Адрес содержит недопустимые символы" }]}>
              <Input />
            </Form.Item>
            <Form.Item name="employmentDate" label="Дата приёма">
              <Input type="date" />
            </Form.Item>
            <Form.Item name="dismissalDate" label="Дата увольнения">
              <Input type="date" />
            </Form.Item>
            <Form.Item name="departmentId" label="Подразделение">
              <Select
                allowClear
                options={(depts.data || []).map((d) => ({
                  value: d.id,
                  label: d.name,
                }))}
              />
            </Form.Item>
            <Form.Item name="positionId" label="Должность">
              <Select
                allowClear
                options={(positions.data || []).map((p) => ({
                  value: p.id,
                  label: p.name,
                }))}
              />
            </Form.Item>
            <Form.Item name="workSchedule" label="График">
              <Input placeholder="5/2" />
            </Form.Item>
            <Form.Item name="employmentStatus" label="Статус">
              <Select
                options={[
                  { value: "ACTIVE", label: "Работает" },
                  { value: "ON_LEAVE", label: "В отпуске" },
                  { value: "SICK_LEAVE", label: "На больничном" },
                  { value: "DISMISSED", label: "Уволен" },
                ]}
              />
            </Form.Item>
          </div>
          <Form.Item
            name="isActive"
            label="Активная учётная запись"
            valuePropName="checked"
          >
            <Switch />
          </Form.Item>
          {editing?.employeeId && isHr && (
              <Card size="small" title="Данные для входа в систему">
                {credentials ? (
                  <Space direction="vertical" style={{ width: "100%" }}>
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
                    <span>
                      Передайте данные сотруднику. После смены временного
                      пароля он больше не будет доступен HR.
                    </span>
                  </Space>
                ) : (
                  <Button
                    type="primary"
                    loading={loadCredentials.isPending}
                    onClick={() =>
                      loadCredentials.mutate(editing.employeeId)
                    }
                  >
                    Показать логин и временный пароль
                  </Button>
                )}
                {!credentials && (
                  <Button style={{ marginLeft: 8 }} loading={createAccount.isPending}
                    onClick={() => createAccount.mutate(editing.employeeId)}>
                    Создать учётную запись
                  </Button>
                )}
              </Card>
            )}
        </Form>
      </Modal>
      <Modal title="Данные для входа нового сотрудника" open={!!issued} maskClosable={false}
        onCancel={() => setIssued(null)}
        footer={<Button type="primary" onClick={() => setIssued(null)}>Я передал данные</Button>}>
        <p>Логин: <Typography.Text copyable strong>{issued?.login}</Typography.Text></p>
        <p>Временный пароль: <Typography.Text copyable strong>{issued?.temporaryPassword}</Typography.Text></p>
      </Modal>
    </>
  );
}
