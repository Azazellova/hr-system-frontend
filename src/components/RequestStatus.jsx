import { Tag } from "antd";
import { statusColor, statusRu } from "../utils/format";
export default function RequestStatus({ status }) {
  return (
    <Tag color={statusColor(status)} bordered={false} className="status-tag">
      {statusRu(status)}
    </Tag>
  );
}
