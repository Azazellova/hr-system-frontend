import { dateRu } from "../utils/format";

export default function DocumentSheet({ document }) {
  const lines = (document.content || "Содержимое документа отсутствует.").replace(/\r/g, "").trim().split("\n");
  const hasHeading = lines.length > 1 && lines[0] === lines[0].toUpperCase();
  const heading = hasHeading ? lines[0] : document.title;
  const body = (hasHeading ? lines.slice(1) : lines).join("\n").trim();
  return (
    <article className="paper">
      <h2>{heading}</h2>
      <div className="paper-meta">
        <span>№ {document.documentId}</span>
        <span>от {dateRu(document.creationDate)}</span>
      </div>
      <div className="paper-body">{body}</div>
      <div className="paper-sign">
        <span>Руководитель ______________</span>
        <span>Сотрудник ______________</span>
      </div>
    </article>
  );
}
