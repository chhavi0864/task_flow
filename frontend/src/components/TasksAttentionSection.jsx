import React from "react";
import moment from "moment";
import { LuClockAlert, LuArrowUpRight, LuCircleCheck } from "react-icons/lu";
import { getDeadlineMeta } from "../utils/deadlineHelper";

const TasksAttentionSection = ({
  tasks = [],
  totalCount = 0,
  onTaskClick,
  onViewAll,
}) => {
  return (
    <div className="card">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-slate-900 text-teal-400 flex items-center justify-center">
            <LuClockAlert className="text-base" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h5 className="text-base font-semibold text-slate-900">
                Tasks Requiring Attention
              </h5>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">
                {totalCount}
              </span>
            </div>
            <p className="text-xs text-slate-500">
              Urgent tasks sorted by nearest deadline (Overdue, Critical ≤ 48h, Due Soon ≤ 5d)
            </p>
          </div>
        </div>

        {onViewAll && (
          <button className="card-btn self-start sm:self-auto" onClick={onViewAll}>
            View All Tasks <LuArrowUpRight className="text-sm" />
          </button>
        )}
      </div>

      {tasks.length === 0 ? (
        <div className="flex items-center gap-3 py-6 px-4 mt-4 rounded-xl bg-slate-50 border border-slate-200/70 text-slate-600 text-sm">
          <LuCircleCheck className="text-teal-600 text-lg shrink-0" />
          <span>No overdue, critical, or due-soon tasks right now.</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
          {tasks.map((task) => {
            const urgency = getDeadlineMeta(
              task.dueDate,
              task.status,
              task.deadlineStatus
            );

            return (
              <button
                key={task._id}
                type="button"
                onClick={() => onTaskClick && onTaskClick(task)}
                className="text-left p-4 rounded-xl bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-teal-300 hover:shadow-sm transition-all cursor-pointer"
              >
                <div className="flex items-start justify-between gap-2">
                  <h6 className="text-sm font-semibold text-slate-900 line-clamp-1">
                    {task.title}
                  </h6>
                  <span
                    className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${urgency.badgeClass}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${urgency.dotClass}`} />
                    {urgency.deadlineStatus}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 mt-3 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-700 font-medium">
                      {task.status}
                    </span>
                    <span className="px-2 py-0.5 rounded bg-slate-200/60 text-slate-700 font-medium">
                      Priority: {task.priority}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-medium text-slate-800">
                      {task.dueDate
                        ? moment(task.dueDate).format("Do MMM YYYY")
                        : "No date"}
                    </span>
                    {urgency.timeHint && (
                      <span className="ml-1.5 text-[11px] font-semibold text-slate-500">
                        ({urgency.timeHint})
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TasksAttentionSection;
