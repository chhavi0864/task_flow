import React from "react";

const InfoCard = ({ icon, label, value, color }) => {
  return (
    <div className="flex items-center gap-3 p-3.5 rounded-xl bg-slate-50/70 border border-slate-200/70">
      <div className={`w-2 h-8 ${color} rounded-full shrink-0`} />
      <div>
        <p className="text-base md:text-lg text-slate-900 font-bold leading-tight">
          {value}
        </p>
        <p className="text-xs text-slate-500 mt-0.5">{label}</p>
      </div>
    </div>
  );
};

export default InfoCard;
