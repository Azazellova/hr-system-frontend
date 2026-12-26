import {
  Button,
  Card,
  Empty,
  Modal,
  Table,
  message,
} from "antd";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { documentsApi } from "../api/endpoints/documents.api";
import { queryKeys } from "../api/cache/queryKeys";
import PageHeader from "../components/PageHeader";
import SolarIcon from "../components/SolarIcon";
import DocumentSheet from "../components/DocumentSheet";
import { dateRu, documentTypeRu } from "../utils/format";

export default function DocumentsPage({ session }) {
  const [selected, setSelected] = useState(null);
  const docs = useQuery({
    queryKey: queryKeys.documents(session.employeeId),
    queryFn: () => documentsApi.byEmployee(session.employeeId),
  });
  // The employee document-list endpoint already returns the complete DocumentResponse,
  // including content. Reusing it also avoids a second GET by documentId that the
  // current employee access policy does not authorize.
  const openDocument = (record) => setSelected(record);
  const document = selected;
  const columns = [
    {
      title: "Документ",
      dataIndex: "title",
      render: (v, row) => (
        <button
          className="document-open-link"
          onClick={() => openDocument(row)}
        >
          <span className="document-icon">
            <SolarIcon name="file-text" size={20} />
          </span>
          <b>{v || "Кадровый документ"}</b>
          <SolarIcon name="arrow-up-right" size={16} />
        </button>
      ),
    },
    { title: "Тип", dataIndex: "documentType", render: documentTypeRu },
    { title: "Дата создания", dataIndex: "creationDate", render: dateRu },
    { title: "Статус", dataIndex: "status" },
    {
      title: "",
      render: (_, r) => (
        <Button type="link" onClick={() => openDocument(r)}>
          Открыть <SolarIcon name="arrow-right" />
        </Button>
      ),
    },
  ];
  return (
    <>
      <PageHeader
        eyebrow="ДОКУМЕНТООБОРОТ"
        title="Мои документы"
        subtitle="Нажмите на документ, чтобы открыть его содержимое."
      />
      <Card className="content-card table-card">
        {docs.data?.length ? (
          <Table
            rowKey="documentId"
            columns={columns}
            dataSource={docs.data}
            loading={docs.isLoading}
            pagination={{ pageSize: 8, showSizeChanger: false }}
            onRow={(record) => ({
              onClick: () => openDocument(record),
              style: { cursor: "pointer" },
            })}
          />
        ) : (
          <Empty description="Документы пока не добавлены" />
        )}
      </Card>
      <Modal
        open={!!selected}
        onCancel={() => setSelected(null)}
        width={820}
        footer={[
          <Button key="print" onClick={() => window.print()}>Печать</Button>,
          <Button key="close" type="primary" onClick={() => setSelected(null)}>Закрыть</Button>,
        ]}
      >
        {document && <DocumentSheet document={document} />}
      </Modal>
    </>
  );
}
