import React, { useContext, useEffect, useState } from "react";
import { UserContext } from "../../context/userContext";
import { useNavigate } from "react-router-dom";
import { SIDE_MENU_DATA, SIDE_MENU_USER_DATA } from "../../utils/data";
import DEFAULT_PROFILE_PICTURE from "../../assets/images/default_user.webp"

const SideMenu = ({ activeMenu }) => {
  const { user, clearUser } = useContext(UserContext);
  const [sideMenuData, setSideMenuData] = useState([]);
  const navigate = useNavigate();

  const handleClick = (route) => {
    if (route === "logout") {
      handleLogout();
      return;
    }

    navigate(route);
  };

  const handleLogout = () => {
    localStorage.clear();
    clearUser();
    navigate("/login");
  };

  useEffect(() => {
    if (user) {
      setSideMenuData(
        user?.role === "admin" ? SIDE_MENU_DATA : SIDE_MENU_USER_DATA
      );
    }

    return () => {};
  }, [user]);

  return (
    <div className="w-64 h-[calc(100vh-61px)] bg-slate-900 text-slate-200 border-r border-slate-800 sticky top-[61px] z-20">
      <div className="flex flex-col items-center justify-center mb-6 pt-6 pb-5 border-b border-slate-800/80">
        <div className="relative">
          <img
            src={user?.profileImageUrl || DEFAULT_PROFILE_PICTURE}
            alt="profile Image"
            className="w-20 h-20 bg-slate-700 rounded-full object-cover ring-2 ring-teal-500/40"
          />
        </div>
        {user?.role === "admin" && (
          <div className="text-[10px] font-semibold uppercase tracking-wider text-teal-300 bg-teal-950/90 border border-teal-700/60 px-3 py-0.5 rounded-full mt-2">
            Admin
          </div>
        )}
        <h5 className="text-white font-semibold leading-6 mt-2.5">
          {user?.name || ""}
        </h5>
        <p className="text-[12px] text-slate-400">{user?.email || ""}</p>
      </div>
      <div className="px-3">
        {sideMenuData.map((item, index) => (
          <button
            key={`menu_${index}`}
            className={`w-full flex items-center gap-3.5 text-[14px] font-medium rounded-lg ${
              activeMenu == item.label
                ? "text-white bg-teal-600/20 border-l-3 border-teal-400"
                : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
            } py-3 px-4 mb-1.5 transition-colors cursor-pointer`}
            onClick={() => handleClick(item.path)}
          >
            <item.icon className="text-lg text-teal-400" />
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default SideMenu;
