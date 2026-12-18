import { Button, Card, Empty, Modal, Table, Typography } from 'antd';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { documentsApi } from '../api/endpoints/documents.api';
import { queryKeys } from '../api/cache/queryKeys';
import PageHeader from '../components/PageHeader';
import SolarIcon from '../components/SolarIcon';
import { dateRu } from '../utils/format';
export default function DocumentsPage({session}){
 const [selected,setSelected]=useState(null);const docs=useQuery({queryKey:queryKeys.documents(session.employeeId),queryFn:()=>documentsApi.byEmployee(session.employeeId)});
 const columns=[{title:'Документ',dataIndex:'title',render:v=><div className="document-cell"><span className="document-icon"><SolarIcon name="file-text" size={20}/></span><b>{v||'Кадровый документ'}</b></div>},{title:'Тип',dataIndex:'documentType'},{title:'Дата создания',dataIndex:'creationDate',render:dateRu},{title:'Статус',dataIndex:'status'},{title:'',render:(_,r)=><Button type="link" onClick={()=>setSelected(r)}>Открыть <SolarIcon name="arrow-right"/></Button>}];
 return <><PageHeader eyebrow="ДОКУМЕНТООБОРОТ" title="Мои документы" subtitle="Трудовые договоры, приказы и другие кадровые документы."/><Card className="content-card table-card">{docs.data?.length?<Table rowKey="documentId" columns={columns} dataSource={docs.data} loading={docs.isLoading} pagination={{pageSize:8,showSizeChanger:false}}/>:<Empty description="Документы пока не добавлены"/>}</Card><Modal title={selected?.title||'Документ'} open={!!selected} onCancel={()=>setSelected(null)} footer={<Button onClick={()=>setSelected(null)}>Закрыть</Button>} width={760}><Typography.Paragraph type="secondary">Создан: {dateRu(selected?.creationDate)}</Typography.Paragraph><div className="document-preview">{selected?.content||'Содержимое документа отсутствует.'}</div></Modal></>;
}
