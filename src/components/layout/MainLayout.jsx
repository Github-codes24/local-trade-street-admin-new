import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import Navbar from "../navbar/Navbar";
import Sidebar from "../sidebar/Sidebar";

const MainLayout = () => {
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen]);

  return (
    <div className="flex h-screen overflow-hidden bg-[#F3F4F6]">
      {/* Desktop Sidebar */}
      <div className="hidden md:flex shrink-0 flex-shrink-0">
        <Sidebar />
      </div>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="fixed inset-0 z-50 flex md:hidden"
        >
          <button
            type="button"
            aria-label="Close navigation menu"
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileOpen(false)}
          />
          <div className="relative z-10 flex w-full max-w-[270px] flex-1 flex-col bg-white shadow-2xl">
            <Sidebar onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      {/* Right Section */}
      <div className="flex flex-col flex-1 h-screen min-w-0">
        {/* Navbar */}
        <div className="sticky top-0 z-40">
          <Navbar
            isMobileMenuOpen={mobileOpen}
            onToggleMobileMenu={() => setMobileOpen((prev) => !prev)}
          />
        </div>

        {/* Scrollable Content with visible scrollbar */}
        <main className="flex-1 overflow-y-auto overflow-x-auto bg-[#F3F4F6] min-w-0">
          <div className="p-4 sm:p-6 pb-12">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default MainLayout;