const MS_PER_HOUR = 60 * 60 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;

/**
 * Fallback client-side deadline classifier if a task payload omits `deadlineStatus`.
 * Matches backend rules in `backend/utils/deadlineHelper.js`.
 */
export const getDeadlineMeta = (dueDate, status, backendDeadlineStatus) => {
  if (backendDeadlineStatus) {
    return computeTimeMeta(dueDate, backendDeadlineStatus);
  }

  if (status === "Completed") {
    return computeTimeMeta(dueDate, "Completed");
  }

  const parsedDue = dueDate ? new Date(dueDate) : null;
  if (!parsedDue || Number.isNaN(parsedDue.getTime())) {
    return computeTimeMeta(dueDate, "No Deadline");
  }

  const diffMs = parsedDue.getTime() - Date.now();
  if (diffMs < 0) return computeTimeMeta(dueDate, "Overdue");
  if (diffMs <= 48 * MS_PER_HOUR) return computeTimeMeta(dueDate, "Critical");
  if (diffMs <= 5 * MS_PER_DAY) return computeTimeMeta(dueDate, "Due Soon");
  return computeTimeMeta(dueDate, "On Track");
};

const computeTimeMeta = (dueDate, deadlineStatus) => {
  const parsedDue = dueDate ? new Date(dueDate) : null;
  let timeHint = "";

  if (
    deadlineStatus !== "Completed" &&
    deadlineStatus !== "No Deadline" &&
    parsedDue &&
    !Number.isNaN(parsedDue.getTime())
  ) {
    const diffMs = parsedDue.getTime() - Date.now();
    if (diffMs < 0) {
      const overdueHours = Math.max(1, Math.round(Math.abs(diffMs) / MS_PER_HOUR));
      timeHint =
        overdueHours < 48
          ? `${overdueHours}h overdue`
          : `${Math.ceil(overdueHours / 24)}d overdue`;
    } else {
      const hoursLeft = Math.max(1, Math.round(diffMs / MS_PER_HOUR));
      timeHint =
        hoursLeft <= 48
          ? `${hoursLeft}h left`
          : `${Math.ceil(hoursLeft / 24)}d left`;
    }
  }

  return {
    deadlineStatus,
    timeHint,
    badgeClass: getUrgencyBadgeStyle(deadlineStatus),
    dotClass: getUrgencyDotStyle(deadlineStatus),
  };
};

export const getUrgencyBadgeStyle = (deadlineStatus) => {
  switch (deadlineStatus) {
    case "Overdue":
      return "bg-rose-50 text-rose-700 border border-rose-200";
    case "Critical":
      return "bg-orange-50 text-orange-700 border border-orange-200";
    case "Due Soon":
      return "bg-amber-50 text-amber-700 border border-amber-200";
    case "On Track":
      return "bg-teal-50 text-teal-700 border border-teal-200";
    case "Completed":
      return "bg-slate-100 text-slate-600 border border-slate-200";
    default:
      return "bg-slate-50 text-slate-500 border border-slate-200";
  }
};

export const getUrgencyDotStyle = (deadlineStatus) => {
  switch (deadlineStatus) {
    case "Overdue":
      return "bg-rose-600";
    case "Critical":
      return "bg-orange-500";
    case "Due Soon":
      return "bg-amber-500";
    case "On Track":
      return "bg-teal-600";
    case "Completed":
      return "bg-slate-500";
    default:
      return "bg-slate-400";
  }
};
