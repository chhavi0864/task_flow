import React from "react";
import Progress from "../layouts/Progress";
import AvatarGroup from "../AvatarGroup";
import { LuPaperclip } from "react-icons/lu";
import moment from "moment";
import { getDeadlineMeta } from "../../utils/deadlineHelper";

const TaskCard = ({
  title,
  description,
  priority,
  status,
  progress,
  createdAt,
  dueDate,
  deadlineStatus,
  assignedTo,
  attachmentCount,
  completedTodoCount,
  todoChecklist,
  onClick,
}) => {
  const urgency = getDeadlineMeta(dueDate, status, deadlineStatus);

  const getStatusTagColor = () => {
    switch (status) {
      case "In Progress":
        return "text-teal-700 bg-teal-50 border border-teal-200";
      case "Completed":
        return "text-slate-700 bg-slate-100 border border-slate-200";
      default:
        return "text-slate-800 bg-slate-100 border border-slate-300";
    }
  };

  const getPriorityTagColor = () => {
    switch (priority) {
      case "Low":
        return "text-teal-700 bg-teal-50/70 border border-teal-200/80";
      case "Medium":
        return "text-amber-700 bg-amber-50 border border-amber-200/80";
      default:
        return "text-rose-700 bg-rose-50 border border-rose-200/80";
    }
  };

  return (
    <div
      className="bg-white rounded-xl py-4 shadow-sm hover:shadow-md border border-slate-200/80 hover:border-teal-300 transition-all cursor-pointer"
      onClick={onClick}
    >
      <div className="flex flex-wrap items-center gap-2 px-4">
        <div
          className={`text-[11px] font-medium ${getStatusTagColor()} px-3 py-0.5 rounded-full`}
        >
          {status}
        </div>

        <div
          className={`text-[11px] font-medium ${getPriorityTagColor()} px-3 py-0.5 rounded-full`}
        >
          {priority} priority
        </div>

        <div
          className={`inline-flex items-center gap-1.5 text-[11px] font-semibold ${urgency.badgeClass} px-3 py-0.5 rounded-full`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${urgency.dotClass}`} />
          {urgency.deadlineStatus}
        </div>
      </div>

      <div
        className={`px-4 border-l-[3px] mt-1 ${
          status === "In Progress"
            ? "border-teal-600"
            : status === "Completed"
            ? "border-slate-500"
            : "border-slate-900"
        }`}
      >
        <p className="text-sm font-semibold text-slate-900 mt-3 line-clamp-2">
          {title}
        </p>
        <p className="text-xs text-slate-500 mt-1.5 line-clamp-2 leading-[18px]">
          {description}
        </p>
        <p className="text-[13px] text-slate-600 font-medium mt-2 mb-2 leading-[18px]">
          Task Done:{" "}
          <span className="font-semibold text-slate-900">
            {completedTodoCount} / {todoChecklist.length || 0}
          </span>
        </p>

        <Progress progress={progress} status={status} />
      </div>

      <div className="px-4 mt-2">
        <div className="flex items-center justify-between my-1">
          <div className="">
            <label className="text-xs text-slate-500">Start Date</label>
            <p className="text-[13px] font-medium text-slate-800">
              {moment(createdAt).format("Do MMM YYYY")}
            </p>
          </div>
          <div className="text-right">
            <label className="text-xs text-slate-500">Due Date</label>
            <p className="text-[13px] font-medium text-slate-900">
              {dueDate ? moment(dueDate).format("Do MMM YYYY") : "No Deadline"}
            </p>
            {urgency.timeHint && (
              <p className="text-[11px] font-semibold text-slate-500">
                {urgency.timeHint}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between mt-3">
          <AvatarGroup avatars={assignedTo || []} />
          {attachmentCount > 0 && (
            <div className="flex items-center gap-2 bg-teal-50 border border-teal-100 px-2.5 py-1.5 rounded-lg">
              <LuPaperclip className="text-teal-700" />
              <span className="text-xs font-medium text-slate-900">
                {attachmentCount}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TaskCard;
