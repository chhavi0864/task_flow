import React, { useState } from "react";
import { HiOutlineMenu, HiOutlineX } from "react-icons/hi";
import SideMenu from "./SideMenu";

const Navbar = ({ activeMenu }) => {
  const [openSideMenu, setOpenSideMenu] = useState(false);
  return (
    <div className="flex items-center gap-3 bg-white border-b border-slate-200/80 backdrop-blur-[2px] py-3.5 px-7 sticky top-0 z-30">
      <button
        className="block lg:hidden text-slate-900"
        onClick={() => setOpenSideMenu(!openSideMenu)}
      >
        {openSideMenu ? (
          <HiOutlineX className="text-2xl" />
        ) : (
          <HiOutlineMenu className="text-2xl" />
        )}
      </button>
      <div className="flex items-center gap-2 cursor-pointer">
        <span className="w-2.5 h-2.5 rounded-full bg-teal-600 inline-block" />
        <h2 className="text-lg font-semibold text-slate-900">TaskFlow</h2>
      </div>
      {openSideMenu && (
        <div className="fixed top-[61px] left-0 z-40">
          <SideMenu activeMenu={activeMenu} />
        </div>
      )}
    </div>
  );
};

export default Navbar;
