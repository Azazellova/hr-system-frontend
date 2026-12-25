import { useState } from "react";
import { Alert, Button, Form, Input, Typography, message, Modal, DatePicker, Select } from "antd";
import { useMutation, useQuery } from "@tanstack/react-query";
import { requestsApi } from "../api/endpoints/requests.api";
import { organizationApi } from "../api/endpoints/organization.api";
import { queryKeys } from "../api/cache/queryKeys";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/endpoints/auth.api";
import SolarIcon from "../components/SolarIcon";

export default function LoginPage() {
  const navigate = useNavigate();
  const [resumeOpen, setResumeOpen] = useState(false);
  const [error, setError] = useState("");
  const [resumeForm] = Form.useForm();
  const selectedDepartmentId = Form.useWatch("departmentId", resumeForm);
  const departments = useQuery({
    queryKey: queryKeys.departments,
    queryFn: organizationApi.publicDepartments,
    enabled: resumeOpen,
  });
  const positions = useQuery({
    queryKey: ["positions", selectedDepartmentId],
    queryFn: () => organizationApi.publicPositions(selectedDepartmentId),
    enabled: resumeOpen && !!selectedDepartmentId,
  });
  const hiring = useMutation({
    mutationFn: (values) => requestsApi.createPublicHiring(values),

    onSuccess: (data) => {
      message.success(
        `Заявка на приём отправлена. Номер заявки: ${data.id ?? "—"}`
      );
      setResumeOpen(false);
      resumeForm.resetFields();
    },

    onError: (e) => {
      message.error(e.userMessage || "Не удалось отправить заявку на приём");
    },
  });
  const submitHiring = async (values) => {
    const payload = {
      ...values,
      birthDate: values.birthDate?.format("YYYY-MM-DD"),
      startDate: values.startDate?.format("YYYY-MM-DD"),
      departmentId: Number(values.departmentId),
      positionId: Number(values.positionId),
      reason: values.reason.trim(),
    };

    try {
      await hiring.mutateAsync(payload);
    } catch (e) {
      // Ошибка уже обрабатывается в onError мутации.
    }
  };
  const login = useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      sessionStorage.setItem("hr_session", JSON.stringify(data));
      navigate("/app");
    },
    onError: (e) =>
      setError(e.userMessage || "Не удалось войти. Проверьте логин и пароль."),
  });
  return (
    <div className="login-page">
      <div className="login-visual">
        <div className="login-brand">
          <div className="brand-mark">К</div>
          <div className="brand-name">
            кадры<span>.</span>
          </div>
        </div>
        <div className="visual-copy">
          <div className="eyebrow">
            <span /> ЕДИНОЕ ПРОСТРАНСТВО КОМАНДЫ
          </div>
          <h1>
            Люди —<br />
            главная <em>ценность.</em>
          </h1>
          <p>
            Все кадровые процессы, документы и информация о команде — в одном
            месте.
          </p>
          <div className="visual-stat-row">
            <div>
              <b>01</b>
              <span>Сотрудники</span>
            </div>
            <div>
              <b>02</b>
              <span>Документы</span>
            </div>
            <div>
              <b>03</b>
              <span>Заявки</span>
            </div>
          </div>
        </div>
        <div className="visual-footer">
          HR MANAGEMENT SYSTEM <span>© 2026</span>
        </div>
      </div>
      <div className="login-form-side">
        <div className="login-form-wrap">
          <div className="mobile-brand">
            <div className="brand-mark">К</div>
            <div className="brand-name">
              кадры<span>.</span>
            </div>
          </div>
          <div className="form-heading">
            <span className="form-kicker">С ВОЗВРАЩЕНИЕМ</span>
            <Typography.Title level={2}>Войти в систему</Typography.Title>
            <Typography.Text type="secondary">
              Введите данные вашей учётной записи
            </Typography.Text>
          </div>
          {error && (
            <Alert
              type="error"
              showIcon
              message={error}
              style={{ marginBottom: 20 }}
            />
          )}
          <Form
            layout="vertical"
            size="large"
            onFinish={(values) => {
              setError("");
              login.mutate(values);
            }}
          >
            <Form.Item
              label="Логин"
              name="login"
              rules={[{ required: true, message: "Введите логин" }]}
            >
              <Input
                prefix={<SolarIcon name="user" size={18} />}
                placeholder="Ваш логин"
                autoComplete="username"
              />
            </Form.Item>
            <Form.Item
              label="Пароль"
              name="password"
              rules={[{ required: true, message: "Введите пароль" }]}
            >
              <Input.Password
                prefix={<SolarIcon name="lock-password" size={18} />}
                placeholder="Введите пароль"
                autoComplete="current-password"
              />
            </Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={login.isPending}
              className="login-submit"
            >
              Войти <SolarIcon name="arrow-right" size={18} />
            </Button>
          </Form>
          <div className="login-divider">
            <span>ИЛИ</span>
          </div>
          <Button
            block
            className="resume-button"
            icon={<SolarIcon name="file-send" size={19} />}
            onClick={() => setResumeOpen(true)}
          >
            Откликнуться на вакансию
          </Button>
          <div className="login-note">
            <SolarIcon name="shield-check" size={17} /> Данные будут переданы в кадровую службу для рассмотрения заявки
          </div>
        </div>
        <div className="login-copyright">
          Возникли проблемы со входом? Обратитесь к администратору системы.
        </div>
      </div>
      <Modal
        title="Заявка на приём на работу"
        open={resumeOpen}
        onCancel={() => {
          setResumeOpen(false);
          resumeForm.resetFields();
        }}
        footer={null}
        destroyOnClose
        width={620}
      >
        <Typography.Paragraph type="secondary">
          Заполните данные кандидата и выберите подразделение и должность.
          Сотрудник будет создан только после одобрения заявки кадровым специалистом.
        </Typography.Paragraph>
        <Form
          form={resumeForm}
          layout="vertical"
          style={{ marginTop: 18 }}
          onFinish={submitHiring}
        >
          <Form.Item label="Фамилия" name="lastName" rules={[{ required: true, min: 2, max: 100, message: "Укажите фамилию (от 2 до 100 символов)" }]}>
            <Input placeholder="Иванов" />
          </Form.Item>
          <Form.Item label="Имя" name="firstName" rules={[{ required: true, min: 2, max: 100, message: "Укажите имя (от 2 до 100 символов)" }]}>
            <Input placeholder="Иван" />
          </Form.Item>
          <Form.Item label="Отчество" name="middleName" rules={[{ max: 100, message: "Не более 100 символов" }]}>
            <Input placeholder="Иванович" />
          </Form.Item>
          <Form.Item label="Дата рождения" name="birthDate" rules={[{ required: true, message: "Укажите дату рождения" }]}>
            <DatePicker style={{ width: "100%" }} format="DD.MM.YYYY" />
          </Form.Item>
          <Form.Item label="Телефон" name="phone" rules={[
            { required: true, message: "Укажите номер телефона" },
            { pattern: /^(?:\+7|8)[\s\-]?\(?\d{3}\)?[\s\-]?\d{3}[\s\-]?\d{2}[\s\-]?\d{2}$/, message: "Формат: +7 900 000-00-00" },
          ]}>
            <Input placeholder="+7 900 000-00-00" />
          </Form.Item>
          <Form.Item label="Электронная почта" name="email" rules={[{ type: "email", message: "Проверьте адрес электронной почты" }, { max: 150 }]}>
            <Input placeholder="name@example.com" />
          </Form.Item>
          <Form.Item label="Адрес проживания" name="address" rules={[{ required: true, whitespace: true, message: "Укажите адрес проживания" }, { max: 255, message: "Не более 255 символов" }]}>
            <Input placeholder="Город, улица, дом" />
          </Form.Item>
          <Form.Item label="График работы" name="workSchedule" rules={[{ max: 100 }]}>
            <Input placeholder="5/2, полный рабочий день" />
          </Form.Item>
          <Form.Item label="Подразделение" name="departmentId" rules={[{ required: true, message: "Выберите подразделение" }]}>
            <Select
              showSearch
              optionFilterProp="label"
              loading={departments.isLoading}
              placeholder="Выберите подразделение"
              options={(departments.data || []).map((d) => ({ value: d.id, label: d.name }))}
              onChange={() => resumeForm.setFieldValue("positionId", undefined)}
            />
          </Form.Item>
          <Form.Item label="Должность" name="positionId" rules={[{ required: true, message: "Выберите должность" }]}>
            <Select
              showSearch
              optionFilterProp="label"
              disabled={!selectedDepartmentId}
              loading={positions.isLoading}
              placeholder="Сначала выберите подразделение"
              options={(positions.data || []).map((p) => ({ value: p.id, label: p.name }))}
            />
          </Form.Item>
          <Form.Item label="Предполагаемая дата приёма" name="startDate" rules={[{ required: true, message: "Укажите предполагаемую дату приёма" }]}>
            <DatePicker style={{ width: "100%" }} format="DD.MM.YYYY" />
          </Form.Item>
          <Form.Item label="Основание / комментарий" name="reason" rules={[{ required: true, whitespace: true, max: 500, message: "Укажите основание (до 500 символов)" }]}>
            <Input.TextArea rows={3} maxLength={500} showCount placeholder="Например, отклик на открытую вакансию" />
          </Form.Item>
          <Button type="primary" block htmlType="submit" loading={hiring.isPending}>
            Отправить заявку
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
