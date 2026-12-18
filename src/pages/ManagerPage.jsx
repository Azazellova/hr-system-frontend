import { Alert } from 'antd';
import PageHeader from '../components/PageHeader';
export default function ManagerPage(){return <><PageHeader eyebrow="СОГЛАСОВАНИЕ" title="Кабинет руководителя" subtitle="Заявки сотрудников вашего подразделения и согласование кадровых решений."/><Alert type="warning" showIcon message="Требуется доработка backend" description="В текущей версии Auth Service поддерживает только роли HR (1) и сотрудник (2). Для руководителя необходимо добавить роль, правила доступа к заявкам своего подразделения и отдельный этап согласования до передачи заявки в HR."/></>}
