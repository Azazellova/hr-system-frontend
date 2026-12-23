import { useState } from "react";
import { Alert, Button, Form, Input, Typography, message, Modal } from "antd";
import { useMutation } from "@tanstack/react-query";
import { resumeApi } from "../api/endpoints/resume.api";
import { useNavigate } from "react-router-dom";
import { authApi } from "../api/endpoints/auth.api";
import SolarIcon from "../components/SolarIcon";

export default function LoginPage() {
  const navigate = useNavigate();
  const [resumeOpen, setResumeOpen] = useState(false);
  const [error, setError] = useState("");
  const [resumeForm] = Form.useForm();
  const resume = useMutation({
    mutationFn: resumeApi.submit,
    onSuccess: () => {
      message.success("Анкета отправлена. Спасибо за отклик!");
      setResumeOpen(false);
      resumeForm.resetFields();
    },
    onError: (e) =>
      message.error(e.userMessage || "Не удалось отправить резюме"),
  });
  const createApplicationPdf = async (values) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1240;
    canvas.height = 1754;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#222629";
    ctx.font = "bold 54px Arial";
    ctx.fillText("Анкета кандидата", 100, 150);
    ctx.fillStyle = "#61892f";
    ctx.fillRect(100, 190, 1040, 5);
    const rows = [
      ["ФИО", values.fullName],
      ["Электронная почта", values.email],
      ["Телефон", values.phone],
      ["Желаемая должность", values.desiredPosition],
    ];
    let y = 310;
    rows.forEach(([label, value]) => {
      ctx.fillStyle = "#7b847b";
      ctx.font = "26px Arial";
      ctx.fillText(label, 100, y);
      ctx.fillStyle = "#222629";
      ctx.font = "bold 34px Arial";
      const text = String(value || "Не указано");
      const maxWidth = 1040;
      const words = text.split(" ");
      let line = "";
      let lineY = y + 58;
      words.forEach((word) => {
        const candidate = line ? `${line} ${word}` : word;
        if (ctx.measureText(candidate).width > maxWidth && line) {
          ctx.fillText(line, 100, lineY);
          line = word;
          lineY += 44;
        } else line = candidate;
      });
      if (line) ctx.fillText(line, 100, lineY);
      y = lineY + 115;
    });
    ctx.fillStyle = "#929991";
    ctx.font = "22px Arial";
    ctx.fillText(
      `Дата заполнения: ${new Date().toLocaleDateString("ru-RU")}`,
      100,
      1600,
    );
    const jpeg = canvas.toDataURL("image/jpeg", 0.92).split(",")[1];
    const binary = atob(jpeg);
    const imageBytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++)
      imageBytes[i] = binary.charCodeAt(i);
    const enc = new TextEncoder();
    const chunks = [];
    const offsets = [0];
    let length = 0;
    const push = (part) => {
      const bytes = typeof part === "string" ? enc.encode(part) : part;
      chunks.push(bytes);
      length += bytes.length;
    };
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    const objects = [
      "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n",
      "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n",
      "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>\nendobj\n",
    ];
    objects.forEach((obj, index) => {
      offsets[index + 1] = length;
      push(obj);
    });
    offsets[4] = length;
    push(
      `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imageBytes.length} >>\nstream\n`,
    );
    push(imageBytes);
    push("\nendstream\nendobj\n");
    offsets[5] = length;
    const stream = "q\n595 0 0 842 0 0 cm\n/Im0 Do\nQ\n";
    push(
      `5 0 obj\n<< /Length ${stream.length} >>\nstream\n${stream}endstream\nendobj\n`,
    );
    const xrefOffset = length;
    push(
      `xref\n0 6\n0000000000 65535 f \n${offsets
        .slice(1)
        .map((offset) => `${String(offset).padStart(10, "0")} 00000 n \n`)
        .join(
          "",
        )}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`,
    );
    const pdfBytes = new Uint8Array(length);
    let cursor = 0;
    chunks.forEach((chunk) => {
      pdfBytes.set(chunk, cursor);
      cursor += chunk.length;
    });
    return new File([pdfBytes], "anketa-kandidata.pdf", {
      type: "application/pdf",
    });
  };
  const submitResume = async (values) => {
    try {
      const file = await createApplicationPdf(values);
      const data = new FormData();
      data.append("fullName", values.fullName);
      data.append("email", values.email);
      data.append("phone", values.phone);
      data.append("message", `Желаемая должность: ${values.desiredPosition}`);
      data.append("file", file);
      resume.mutate(data);
    } catch (e) {
      message.error("Не удалось подготовить анкету. Попробуйте ещё раз.");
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
            Отправить резюме на работу
          </Button>
          <div className="login-note">
            <SolarIcon name="shield-check" size={17} /> Ваши данные защищены и
            доступны только авторизованным пользователям
          </div>
        </div>
        <div className="login-copyright">
          Возникли проблемы со входом? Обратитесь к администратору системы.
        </div>
      </div>
      <Modal
        title="Отклик на вакансию"
        open={resumeOpen}
        onCancel={() => {
          setResumeOpen(false);
          resumeForm.resetFields();
        }}
        footer={null}
        destroyOnClose
      >
        <Typography.Paragraph type="secondary">
          Укажите основные данные для связи и желаемую должность. Система
          сформирует анкету автоматически — прикреплять собственное резюме не
          нужно.
        </Typography.Paragraph>
        <Form
          form={resumeForm}
          layout="vertical"
          style={{ marginTop: 18 }}
          onFinish={submitResume}
        >
          <Form.Item
            label="ФИО"
            name="fullName"
            rules={[
              { required: true, message: "Укажите ФИО" },
              { min: 2, max: 180, message: "От 2 до 180 символов" },
            ]}
          >
            <Input placeholder="Иванов Иван Иванович" />
          </Form.Item>
          <Form.Item
            label="Электронная почта"
            name="email"
            rules={[
              { required: true, message: "Укажите электронную почту" },
              { type: "email", message: "Проверьте адрес электронной почты" },
            ]}
          >
            <Input placeholder="name@example.com" />
          </Form.Item>
          <Form.Item
            label="Телефон"
            name="phone"
            rules={[{ required: true, message: "Укажите номер телефона" }]}
          >
            <Input placeholder="+7 900 000-00-00" />
          </Form.Item>
          <Form.Item
            label="Желаемая должность"
            name="desiredPosition"
            rules={[
              { required: true, message: "Укажите желаемую должность" },
              { max: 120, message: "Не более 120 символов" },
            ]}
          >
            <Input placeholder="Например, менеджер по продажам" />
          </Form.Item>
          <Button
            type="primary"
            block
            htmlType="submit"
            loading={resume.isPending}
          >
            Отправить анкету
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
