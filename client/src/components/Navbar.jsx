import React from "react";
import { Link, useLocation } from "react-router-dom";
import { GiHamburgerMenu } from "react-icons/gi";
import { PiBowlFoodDuotone } from "react-icons/pi";

const Navbar = ({ children }) => {
  const location = useLocation();

  const navItems = [
    { name: "Home", path: "/home" },
    { name: "Producers", path: "/producers" },
    { name: "Events", path: "/events" },
  ];

  const isActive = (path) => location.pathname === path;

  // 🧠 Close drawer when a link is clicked
  const handleLinkClick = () => {
    const drawerCheckbox = document.getElementById("my-drawer-2");
    if (drawerCheckbox) drawerCheckbox.checked = false;
  };

  return (
    <div className="drawer fixed z-50 w-full">
      <input id="my-drawer-2" type="checkbox" className="drawer-toggle" />
      <div className="drawer-content flex flex-col">
        {/* Navbar */}
        <div className="navbar bg-base-200 shadow-md h-18">
          {/* Logo */}
          <div className="flex-1 px-2 text-xl flex items-center gap-2 font-bold">
            <PiBowlFoodDuotone size={32} />
            Food Bridge
          </div>

          {/* Mobile Menu Button */}
          <div className="flex-none lg:hidden">
            <label
              htmlFor="my-drawer-2"
              aria-label="open sidebar"
              className="btn btn-square btn-ghost"
            >
              <GiHamburgerMenu size={26} />
            </label>
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex">
            <ul className="menu menu-horizontal px-1">
              {navItems.map((item) => (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    className={`px-4 rounded-lg font-medium transition-all duration-300 ${
                      isActive(item.path)
                        ? "bg-primary text-white shadow"
                        : "text-base-content hover:bg-primary hover:text-white"
                    }`}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Page Content */}
        {children}
      </div>

      {/* Sidebar Drawer (Mobile Menu) */}
      <div className="drawer-side">
        <label
          htmlFor="my-drawer-2"
          aria-label="close sidebar"
          className="drawer-overlay"
        ></label>
        <ul className="menu bg-base-200 min-h-full w-80 space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <div className="flex">
                <Link
                  to={item.path}
                  onClick={handleLinkClick} // 👈 Close drawer here
                  className={`p-3 rounded-lg font-semibold transition-all duration-300 grow ${
                    isActive(item.path)
                      ? "bg-primary text-white shadow-md"
                      : "text-base-content hover:bg-primary hover:text-white"
                  }`}
                >
                  {item.name}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default Navbar;
