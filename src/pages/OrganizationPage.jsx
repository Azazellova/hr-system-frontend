import { Card, Empty, List, Tag, Tree } from 'antd';
import { useQuery } from '@tanstack/react-query';
import { organizationApi } from '../api/endpoints/organization.api';
import { employeesApi } from '../api/endpoints/employees.api';
import { queryKeys } from '../api/cache/queryKeys';
import PageHeader from '../components/PageHeader';
import SolarIcon from '../components/SolarIcon';
export default function OrganizationPage(){
 const deps=useQuery({queryKey:queryKeys.departments,queryFn:organizationApi.departments});const people=useQuery({queryKey:queryKeys.employees,queryFn:employeesApi.list});
 return <><PageHeader eyebrow="ОРГАНИЗАЦИЯ" title="Структура компании" subtitle="Подразделения, руководители и численность команды."/><div className="org-summary"><Card className="metric-card"><span>Подразделения</span><b>{deps.data?.length??'—'}</b></Card><Card className="metric-card"><span>Сотрудники</span><b>{people.data?.length??'—'}</b></Card></div><Card className="content-card" title="Подразделения"><List loading={deps.isLoading} dataSource={deps.data||[]} locale={{emptyText:<Empty description="Подразделения не найдены"/>}} renderItem={d=><List.Item><List.Item.Meta avatar={<div className="org-icon"><SolarIcon name="buildings"/></div>} title={<b>{d.name}</b>} description={`ID подразделения: ${d.id} · Руководитель: ${d.managerId||'не назначен'}`}/><Tag>{(people.data||[]).filter(p=>p.departmentId===d.id).length} чел.</Tag></List.Item>}/></Card></>;
}
