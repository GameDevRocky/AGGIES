// src/layouts/MainLayout.jsx
import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

const MainLayout = () => {
  return (
    <div className="min-h-screen flex flex-col bg-base-200">
        <Navbar/>
      <main className="flex-1 mt-18">
        <Outlet /> {/* This is where page content will render */}
      </main>
    </div>
  );
};

export default MainLayout;
