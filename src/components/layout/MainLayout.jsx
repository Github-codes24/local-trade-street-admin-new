import { useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../navbar/Navbar";
import Sidebar from "../sidebar/Sidebar";

const MainLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-100">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex shrink-0 flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative flex-1 flex flex-col max-w-[270px] w-full bg-white z-10 shadow-2xl">
            <Sidebar onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Right Section */}
      <div className="flex flex-col flex-1 h-screen min-w-0">
        {/* Navbar */}
        <div className="sticky top-0 z-40">
          <Navbar onToggleMobileMenu={() => setMobileOpen((prev) => !prev)} />
        </div>

        {/* Scrollable Content with visible scrollbar */}
        <main className="flex-1 overflow-y-auto overflow-x-auto bg-gray-100 min-w-0">
          <div className="p-4 sm:p-6 pb-12">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;