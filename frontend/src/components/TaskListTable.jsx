import React from "react";
import moment from "moment";
import { getDeadlineMeta } from "../utils/deadlineHelper";

const TaskListTable = ({ tableData, onTaskClick }) => {
  const getStatusBadgeColor = (status) => {
    switch (status) {
      case "Completed":
        return "bg-teal-50 text-teal-700 border border-teal-200";

      case "Pending":
        return "bg-slate-100 text-slate-800 border border-slate-300";

      case "In Progress":
        return "bg-sky-50 text-sky-700 border border-sky-200";

      default:
        return "bg-slate-100 text-slate-600 border border-slate-200";
    }
  };

  const getPriorityBadgeColor = (priority) => {
    switch (priority) {
      case "High":
        return "bg-rose-50 text-rose-700 border border-rose-200";
      case "Medium":
        return "bg-amber-50 text-amber-700 border border-amber-200";
      case "Low":
        return "bg-teal-50 text-teal-700 border border-teal-200";
      default:
        return "bg-slate-100 text-slate-600 border border-slate-200";
    }
  };

  return (
    <div className="overflow-x-auto p-0 rounded-lg mt-3">
      <table className="min-w-full">
        <thead>
          <tr className="text-left border-b border-slate-200 bg-slate-50/70">
            <th className="py-3 px-4 text-slate-700 font-semibold text-[13px]">
              Name
            </th>
            <th className="py-3 px-4 text-slate-700 font-semibold text-[13px]">
              Status
            </th>
            <th className="py-3 px-4 text-slate-700 font-semibold text-[13px]">
              Priority
            </th>
            <th className="py-3 px-4 text-slate-700 font-semibold text-[13px]">
              Urgency
            </th>
            <th className="py-3 px-4 text-slate-700 font-semibold text-[13px] hidden md:table-cell">
              Due Date
            </th>
          </tr>
        </thead>
        <tbody className="">
          {tableData.length === 0 ? (
            <tr>
              <td
                colSpan={5}
                className="py-6 px-4 text-center text-sm text-slate-500"
              >
                No tasks found.
              </td>
            </tr>
          ) : (
            tableData.map((task) => {
              const urgency = getDeadlineMeta(
                task.dueDate,
                task.status,
                task.deadlineStatus
              );
              return (
                <tr
                  key={task._id}
                  onClick={() => onTaskClick && onTaskClick(task)}
                  className={`border-t border-slate-200/80 ${
                    onTaskClick ? "hover:bg-slate-50 cursor-pointer" : ""
                  }`}
                >
                  <td className="py-3.5 px-4 text-slate-800 font-medium text-[13px]">
                    <p className="line-clamp-1">{task.title}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-1 text-xs font-medium rounded-full inline-block ${getStatusBadgeColor(
                        task.status
                      )}`}
                    >
                      {task.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`px-2.5 py-1 text-xs font-medium rounded-full inline-block ${getPriorityBadgeColor(
                        task.priority
                      )}`}
                    >
                      {task.priority}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded-full ${urgency.badgeClass}`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${urgency.dotClass}`}
                      />
                      {urgency.deadlineStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 text-[13px] text-nowrap hidden md:table-cell">
                    {task.dueDate
                      ? moment(task.dueDate).format("Do MMM YYYY")
                      : "No Deadline"}
                  </td>
                </tr>
              );
            })
          )}
        </tbody>
      </table>
    </div>
  );
};

export default TaskListTable;
