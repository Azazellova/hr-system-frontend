import { Card, Empty, List, Tag } from "antd";
import { absencesOf, absenceText } from "../utils/absence";

const phases = { now: ["green", "Сейчас"], future: ["blue", "Запланирован"], past: ["default", "Завершён"] };

export default function AbsencePeriods({ requests, title, nameOf, hidePast }) {
  const items = absencesOf(requests).filter((r) => !hidePast || r.phase !== "past");
  return (
    <Card className="content-card" title={title} style={{ marginTop: 18 }}>
      {items.length ? (
        <List
          dataSource={items}
          rowKey="id"
          renderItem={(r) => (
            <List.Item extra={<Tag color={phases[r.phase][0]}>{phases[r.phase][1]}</Tag>}>
              {nameOf && <b style={{ marginRight: 8 }}>{nameOf(r.employeeId)}</b>}
              {absenceText(r)}
            </List.Item>
          )}
        />
      ) : (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="Согласованных отпусков и больничных нет" />
      )}
    </Card>
  );
}
