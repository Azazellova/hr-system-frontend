import { useState } from 'react';
import { Alert, Button, Card, Form, Input, Typography, message, Modal, Upload } from 'antd';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { authApi } from '../api/endpoints/auth.api';
import SolarIcon from '../components/SolarIcon';

export default function LoginPage() {
  const navigate = useNavigate(); const [resumeOpen, setResumeOpen] = useState(false); const [error, setError] = useState('');
  const login = useMutation({ mutationFn: authApi.login, onSuccess: (data) => { sessionStorage.setItem('hr_session', JSON.stringify(data)); navigate('/app'); }, onError: (e) => setError(e.userMessage || 'Не удалось войти. Проверьте логин и пароль.') });
  return <div className="login-page"><div className="login-visual"><div className="login-brand"><div className="brand-mark">К</div><div className="brand-name">кадры<span>.</span></div></div><div className="visual-copy"><div className="eyebrow"><span/> ЕДИНОЕ ПРОСТРАНСТВО КОМАНДЫ</div><h1>Люди —<br/>главная <em>ценность.</em></h1><p>Все кадровые процессы, документы и информация о команде — в одном месте.</p><div className="visual-stat-row"><div><b>01</b><span>Сотрудники</span></div><div><b>02</b><span>Документы</span></div><div><b>03</b><span>Заявки</span></div></div></div><div className="visual-footer">HR MANAGEMENT SYSTEM <span>© 2026</span></div></div>
    <div className="login-form-side"><div className="login-form-wrap"><div className="mobile-brand"><div className="brand-mark">К</div><div className="brand-name">кадры<span>.</span></div></div><div className="form-heading"><span className="form-kicker">С ВОЗВРАЩЕНИЕМ</span><Typography.Title level={2}>Войти в систему</Typography.Title><Typography.Text type="secondary">Введите данные вашей учётной записи</Typography.Text></div>
      {error && <Alert type="error" showIcon message={error} style={{ marginBottom:20 }} />}
      <Form layout="vertical" size="large" onFinish={(values) => { setError(''); login.mutate(values); }}>
        <Form.Item label="Логин" name="login" rules={[{ required:true, message:'Введите логин' }]}><Input prefix={<SolarIcon name="user" size={18}/>} placeholder="Ваш логин" autoComplete="username" /></Form.Item>
        <Form.Item label="Пароль" name="password" rules={[{ required:true, message:'Введите пароль' }]}><Input.Password prefix={<SolarIcon name="lock-password" size={18}/>} placeholder="Введите пароль" autoComplete="current-password" /></Form.Item>
        <Button type="primary" htmlType="submit" block loading={login.isPending} className="login-submit">Войти <SolarIcon name="arrow-right" size={18}/></Button>
      </Form>
      <div className="login-divider"><span>ИЛИ</span></div>
      <Button block className="resume-button" icon={<SolarIcon name="file-send" size={19}/>} onClick={() => setResumeOpen(true)}>Отправить резюме на работу</Button>
      <div className="login-note"><SolarIcon name="shield-check" size={17}/> Ваши данные защищены и доступны только авторизованным пользователям</div>
    </div><div className="login-copyright">Возникли проблемы со входом? Обратитесь к администратору системы.</div></div>
    <Modal title="Отклик на вакансию" open={resumeOpen} onCancel={() => setResumeOpen(false)} footer={null}><Alert type="info" showIcon message="Отправка резюме пока не подключена" description="В текущем backend отсутствует API для приёма резюме. Для включения функции потребуется добавить endpoint и обработчик файла."/><Form layout="vertical" style={{ marginTop:18 }}><Form.Item label="ФИО"><Input placeholder="Иванов Иван Иванович"/></Form.Item><Form.Item label="Электронная почта"><Input placeholder="name@example.com"/></Form.Item><Form.Item label="Резюме"><Upload beforeUpload={() => false} maxCount={1}><Button icon={<SolarIcon name="paperclip"/>}>Выбрать файл</Button></Upload></Form.Item><Button block disabled>Отправить резюме</Button></Form></Modal>
  </div>;
}
