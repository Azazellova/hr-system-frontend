import { Avatar, Dropdown, Layout, Menu, Space } from "antd";
import { useLocation, useNavigate, Outlet } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import { authApi } from "../api/endpoints/auth.api";
import SolarIcon from "../components/SolarIcon";
import { fullName } from "../utils/format";

const { Sider, Header, Content } = Layout;
export default function AppLayout({ session, employee, children }) {
  const navigate = useNavigate();
  const location = useLocation();
  const roleId = Number(session?.roleId);
  const isHr = roleId === 1;
  const isManager = roleId === 3;
  const isAdmin = roleId === 4;
  const items = [
    { key: "/app", icon: <SolarIcon name="widget-2" />, label: "Обзор" },
    {
      key: "/app/profile",
      icon: <SolarIcon name="user-rounded" />,
      label: "Мои данные",
    },
    {
      key: "/app/requests",
      icon: <SolarIcon name="clipboard-list" />,
      label: "Мои заявки",
    },
    {
      key: "/app/documents",
      icon: <SolarIcon name="folder-with-files" />,
      label: "Документы",
    },
    ...(isManager
      ? [
          {
            key: "/app/manager",
            icon: <SolarIcon name="clipboard-check" />,
            label: "Согласование",
          },
        ]
      : []),
    ...(isHr || isAdmin
      ? [
          { type: "divider" },
          ...(isHr
            ? [
                {
                  key: "/app/hr-requests",
                  icon: <SolarIcon name="inbox" />,
                  label: "Обработка заявок",
                },
              ]
            : []),
          {
            key: "/app/employees",
            icon: <SolarIcon name="users-group-rounded" />,
            label: isAdmin ? "Администрирование" : "Сотрудники",
          },
          {
            key: "/app/organization",
            icon: <SolarIcon name="buildings" />,
            label: "Структура",
          },
        ]
      : []),
  ];
  const logout = useMutation({
    mutationFn: () => authApi.logout(session.sessionId),
    onSettled: () => {
      sessionStorage.removeItem("hr_session");
      navigate("/login");
    },
  });
  const displayName = fullName(employee || {});
  return (
    <Layout className="app-shell">
      <Sider width={258} breakpoint="lg" collapsedWidth="0" className="sidebar">
        <div className="brand">
          <div className="brand-mark">К</div>
          <div>
            <div className="brand-name">
              кадры<span>.</span>
            </div>
            <div className="brand-caption">УПРАВЛЕНИЕ ПЕРСОНАЛОМ</div>
          </div>
        </div>
        <div className="workspace-label">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={items}
          onClick={({ key }) => navigate(key)}
          className="side-menu"
        />
        <div className="sidebar-bottom">
          <div className="help-card">
            <div className="help-icon">
              <SolarIcon name="chat-round-dots" size={21} />
            </div>
            <b>Нужна помощь?</b>
            <span>Обратитесь в отдел кадров</span>
          </div>
          <div className="sidebar-version">
            HR SYSTEM <span>v1.0</span>
          </div>
        </div>
      </Sider>
      <Layout>
        <Header className="topbar">
          <div className="topbar-left">
            <span className="topbar-context">Корпоративный портал</span>
            <span className="topbar-dot">/</span>
            <span className="topbar-current">Личный кабинет</span>
          </div>
          <Space size={18}>
            <Dropdown
              menu={{
                items: [
                  {
                    key: "profile",
                    label: "Мой профиль",
                    onClick: () => navigate("/app/profile"),
                  },
                  { type: "divider" },
                  {
                    key: "logout",
                    label: "Выйти из системы",
                    danger: true,
                    onClick: () => logout.mutate(),
                  },
                ],
              }}
              trigger={["click"]}
            >
              <button className="user-menu">
                <Avatar
                  style={{
                    background: "#E7EEDC",
                    color: "#456B1E",
                    fontWeight: 800,
                  }}
                >
                  {displayName[0] || "С"}
                </Avatar>
                <span className="user-menu-info">
                  <b>{displayName}</b>
                  <small>
                    {isAdmin
                      ? "Администратор"
                      : isHr
                        ? "HR-специалист"
                        : isManager
                          ? "Руководитель"
                          : "Сотрудник"}
                  </small>
                </span>
                <SolarIcon name="alt-arrow-down" size={16} />
              </button>
            </Dropdown>
          </Space>
        </Header>
        <Content className="main-content">{children || <Outlet />}</Content>
      </Layout>
    </Layout>
  );
}
