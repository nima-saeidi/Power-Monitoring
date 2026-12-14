import { Outlet, useLocation } from "react-router";
import AppHeader from "./AppHeader";
import Backdrop from "./Backdrop";
import AppSidebar from "./AppSidebar";
import AppFooter from "./AppFooter";
import { SidebarProvider, useSidebar } from "../../context/SidebarContext";

const LayoutContent: React.FC = () => {
  const location = useLocation();
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();

  return (
    <div dir="rtl" className="min-h-screen xl:flex">
      <div className="mx-1">
        <AppSidebar />
        <Backdrop />
      </div>

      <div
        className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ease-in-out ${
          isExpanded || isHovered ? "lg:mr-[250px]" : "lg:mr-[90px]"
        } ${isMobileOpen ? "ml-0" : ""}`}
      >
        <AppHeader />

        {location.pathname !== "/" ? (
          <div className="flex-1 flex justify-center w-[98%] mx-auto mb-8 bg-white border border-gray-200 z-20 dark:border-gray-800 dark:bg-gray-900 lg:mt-2 lg:rounded-2xl">
            <Outlet />
          </div>
        ) : (
          <div className="flex-1 flex justify-center w-full p-5 pb-15">
            <Outlet />
          </div>
        )}

        <AppFooter />
      </div>
    </div>
  );
};

const AppLayout: React.FC = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};

export default AppLayout;
