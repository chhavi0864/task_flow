const MS_PER_HOUR = 60 * 60 * 1000;
const MS_PER_DAY = 24 * MS_PER_HOUR;
const CRITICAL_WINDOW_MS = 48 * MS_PER_HOUR;
const DUE_SOON_WINDOW_MS = 5 * MS_PER_DAY;

const URGENCY_RANK = {
  Overdue: 1,
  Critical: 2,
  "Due Soon": 3,
  "On Track": 4,
  "No Deadline": 5,
  Completed: 6,
};

/**
 * Classify a task's deadline urgency dynamically from `dueDate` and `status`.
 * Uses UTC epoch milliseconds so comparisons are consistent across time zones.
 */
const classifyTaskDeadline = (dueDate, status, referenceDate = new Date()) => {
  if (status === "Completed") {
    return {
      deadlineStatus: "Completed",
      urgencyRank: URGENCY_RANK.Completed,
      hoursRemaining: null,
      daysRemaining: null,
    };
  }

  const parsedDue = dueDate ? new Date(dueDate) : null;
  if (!parsedDue || Number.isNaN(parsedDue.getTime())) {
    return {
      deadlineStatus: "No Deadline",
      urgencyRank: URGENCY_RANK["No Deadline"],
      hoursRemaining: null,
      daysRemaining: null,
    };
  }

  const now = new Date(referenceDate);
  const diffMs = parsedDue.getTime() - now.getTime();
  const hoursRemaining = Math.round(diffMs / MS_PER_HOUR);
  const daysRemaining =
    diffMs < 0
      ? Math.floor(diffMs / MS_PER_DAY)
      : Math.ceil(diffMs / MS_PER_DAY);

  let deadlineStatus = "On Track";
  if (diffMs < 0) {
    deadlineStatus = "Overdue";
  } else if (diffMs <= CRITICAL_WINDOW_MS) {
    deadlineStatus = "Critical";
  } else if (diffMs <= DUE_SOON_WINDOW_MS) {
    deadlineStatus = "Due Soon";
  }

  return {
    deadlineStatus,
    urgencyRank: URGENCY_RANK[deadlineStatus],
    hoursRemaining,
    daysRemaining,
  };
};

/**
 * Attach computed deadline metadata to a task document without mutating MongoDB.
 */
const enrichTaskWithDeadline = (task, referenceDate = new Date()) => {
  const plainTask =
    typeof task.toObject === "function" ? task.toObject() : { ...task };
  const deadlineInfo = classifyTaskDeadline(
    plainTask.dueDate,
    plainTask.status,
    referenceDate
  );

  return {
    ...plainTask,
    ...deadlineInfo,
  };
};

/**
 * Calculate deadline counts and sorted attention tasks across all accessible tasks.
 */
const summarizeDeadlineMetrics = (tasks, referenceDate = new Date()) => {
  const counts = {
    overdueTasks: 0,
    criticalTasks: 0,
    dueSoonTasks: 0,
    upcomingTasks: 0,
    onTrackTasks: 0,
    noDeadlineTasks: 0,
  };

  const attentionCandidates = [];

  tasks.forEach((task) => {
    const enriched = enrichTaskWithDeadline(task, referenceDate);

    switch (enriched.deadlineStatus) {
      case "Overdue":
        counts.overdueTasks += 1;
        attentionCandidates.push(enriched);
        break;
      case "Critical":
        counts.criticalTasks += 1;
        counts.upcomingTasks += 1;
        attentionCandidates.push(enriched);
        break;
      case "Due Soon":
        counts.dueSoonTasks += 1;
        counts.upcomingTasks += 1;
        attentionCandidates.push(enriched);
        break;
      case "On Track":
        counts.onTrackTasks += 1;
        break;
      case "No Deadline":
        counts.noDeadlineTasks += 1;
        break;
      default:
        break;
    }
  });

  // Sort urgent tasks by earliest deadline first (most overdue -> critical -> due soon)
  attentionCandidates.sort(
    (a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
  );

  return {
    deadlineCounts: counts,
    attentionTasks: attentionCandidates,
  };
};

module.exports = {
  classifyTaskDeadline,
  enrichTaskWithDeadline,
  summarizeDeadlineMetrics,
};
