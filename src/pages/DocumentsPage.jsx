import {
  Button,
  Card,
  Empty,
  Modal,
  Table,
  Typography,
  message,
  Skeleton,
} from "antd";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { documentsApi } from "../api/endpoints/documents.api";
import { queryKeys } from "../api/cache/queryKeys";
import PageHeader from "../components/PageHeader";
import SolarIcon from "../components/SolarIcon";
import { dateRu } from "../utils/format";

export default function DocumentsPage({ session }) {
  const [selected, setSelected] = useState(null);
  const docs = useQuery({
    queryKey: queryKeys.documents(session.employeeId),
    queryFn: () => documentsApi.byEmployee(session.employeeId),
  });
  const detail = useQuery({
    queryKey: ["document", selected?.documentId],
    queryFn: () => documentsApi.get(selected.documentId),
    enabled: !!selected?.documentId,
  });
  const openDocument = (record) => setSelected(record);
  const document = detail.data || selected;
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
    { title: "Тип", dataIndex: "documentType" },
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
        title={document?.title || "Документ"}
        open={!!selected}
        onCancel={() => setSelected(null)}
        footer={<Button onClick={() => setSelected(null)}>Закрыть</Button>}
        width={760}
      >
        {detail.isLoading ? (
          <Skeleton active />
        ) : (
          <>
            <Typography.Paragraph type="secondary">
              Создан: {dateRu(document?.creationDate)} · Тип:{" "}
              {document?.documentType || "—"} · Статус:{" "}
              {document?.status || "—"}
            </Typography.Paragraph>
            <div className="document-preview">
              {document?.content || "Содержимое документа отсутствует."}
            </div>
            {detail.isError && (
              <Typography.Text type="danger">
                Не удалось загрузить полную версию документа. Показаны доступные
                сведения из списка.
              </Typography.Text>
            )}
          </>
        )}
      </Modal>
    </>
  );
}
