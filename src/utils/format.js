export const fullName = (person = {}) =>
  [person.lastName, person.firstName, person.middleName]
    .filter(Boolean)
    .join(" ") || "Сотрудник";
export const dateRu = (value) =>
  value ? new Date(value).toLocaleDateString("ru-RU") : "—";
export const moneyRu = (value) =>
  value == null
    ? "—"
    : new Intl.NumberFormat("ru-RU", {
        style: "currency",
        currency: "RUB",
        maximumFractionDigits: 0,
      }).format(value);
export const requestTypeRu = (type) =>
  ({
    HIRING: "Приём на работу",
    TRANSFER: "Перевод",
    INCREASE: "Повышение",
    DISMISSAL: "Увольнение",
    VACATION: "Отпуск",
    SICK_LEAVE: "Больничный",
  })[type] ||
  type ||
  "Заявка";
export const statusRu = (status) =>
  ({
    PENDING: "На рассмотрении",
    PENDING_MANAGER: "Ожидает руководителя",
    PENDING_HR: "Ожидает HR",
    APPROVED: "Согласована",
    REJECTED: "Отклонена",
    COMPLETED: "Завершена",
  })[status] ||
  status ||
  "Неизвестно";
export const statusColor = (status) =>
  ({
    PENDING: "gold",
    PENDING_MANAGER: "orange",
    PENDING_HR: "gold",
    APPROVED: "green",
    REJECTED: "red",
    COMPLETED: "blue",
  })[status] || "default";

export const documentTypeRu = (type) =>
  ({
    EMPLOYMENT_CONTRACT: "Трудовой договор",
    HIRING_ORDER: "Приказ о приёме на работу",
    INCREASE_ORDER: "Приказ о повышении",
    SICK_LEAVE_CERTIFICATE: "Уведомление о больничном",
    VACATION_ORDER: "Приказ о предоставлении отпуска",
    DISMISSAL_ORDER: "Приказ об увольнении",
  })[type] || type || "Документ";
