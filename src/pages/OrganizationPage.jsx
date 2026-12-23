import { Card, Empty, Tree, Tag } from "antd";
import { useQuery } from "@tanstack/react-query";
import { organizationApi } from "../api/endpoints/organization.api";
import { employeesApi } from "../api/endpoints/employees.api";
import { queryKeys } from "../api/cache/queryKeys";
import PageHeader from "../components/PageHeader";
import SolarIcon from "../components/SolarIcon";

export default function OrganizationPage() {
  const tree = useQuery({
    queryKey: ["organization", "tree"],
    queryFn: organizationApi.tree,
  });
  const deps = useQuery({
    queryKey: queryKeys.departments,
    queryFn: organizationApi.departments,
  });
  const people = useQuery({
    queryKey: queryKeys.employees,
    queryFn: employeesApi.list,
  });
  const departmentCount = deps.data?.length ?? 0;
  const employeeCount = people.data?.length ?? 0;
  const treeData = (tree.data || []).map((node, index) => {
    const convert = (item, path = "") => {
      const key = `${path}${item.type}-${item.id}`;
      const isDepartment = item.type === "DEPARTMENT";
      const departmentEmployees = isDepartment
        ? (people.data || []).filter(
            (p) => Number(p.departmentId) === Number(item.id),
          )
        : [];
      const department = isDepartment
        ? (deps.data || []).find((d) => Number(d.id) === Number(item.id))
        : null;
      const manager = department?.managerId
        ? (people.data || []).find(
            (p) => Number(p.employeeId) === Number(department.managerId),
          )
        : null;
      return {
        key,
        title: (
          <div className="org-tree-node">
            <span className={`org-tree-icon ${isDepartment ? "" : "position"}`}>
              <SolarIcon
                name={isDepartment ? "buildings" : "user-id"}
                size={17}
              />
            </span>
            <span className="org-tree-label">
              <b>{item.name}</b>
              {isDepartment && (
                <small>
                  {manager
                    ? `Руководитель: ${[manager.lastName, manager.firstName].filter(Boolean).join(" ")}`
                    : `Руководитель: ${department?.managerId ? `сотрудник №${department.managerId}` : "не назначен"}`}
                </small>
              )}
            </span>
            {isDepartment && <Tag>{departmentEmployees.length} чел.</Tag>}
          </div>
        ),
        children: (item.children || []).map((child) =>
          convert(child, `${key}-`),
        ),
        selectable: false,
      };
    };
    return convert(node, `${index}-`);
  });
  return (
    <>
      <PageHeader
        eyebrow="ОРГАНИЗАЦИЯ"
        title="Структура компании"
        subtitle="Подразделения и должности в виде вложенной структуры. Раскройте нужный отдел, чтобы посмотреть его состав."
      />
      <div className="org-summary">
        <Card className="metric-card">
          <span>Подразделения</span>
          <b>{departmentCount || "—"}</b>
        </Card>
        <Card className="metric-card">
          <span>Сотрудники</span>
          <b>{employeeCount || "—"}</b>
        </Card>
      </div>
      <Card className="content-card" title="Организационная структура">
        {tree.isLoading || deps.isLoading || people.isLoading ? (
          <div className="org-tree-loading">Загружаем структуру…</div>
        ) : tree.isError ? (
          <Empty description="Не удалось загрузить структуру компании" />
        ) : treeData.length ? (
          <Tree
            className="organization-tree"
            treeData={treeData}
            defaultExpandAll={false}
            showLine={{ showLeafIcon: false }}
            blockNode
          />
        ) : (
          <Empty description="Подразделения не найдены" />
        )}
      </Card>
    </>
  );
}
