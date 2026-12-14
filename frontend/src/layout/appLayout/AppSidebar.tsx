import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import {
  appRoutes,
  IAppRoutesItem,
  UserRole,
} from "../../core/routes/appRoutes";
import { useSidebar } from "../../context/SidebarContext";
import { ChevronDownIcon, FlipHorizontal } from "lucide-react";
import { useAuthStore } from "@/zustand/store/authStore";

const AppSidebar: React.FC = () => {
  const {
    isExpanded,
    isMobileOpen,
    isHovered,
    setIsHovered,
    toggleMobileSidebar,
    toggleSidebar,
  } = useSidebar();

  const handleToggle = () => {
    if (window.innerWidth >= 1024) {
      toggleSidebar();
    } else {
      toggleMobileSidebar();
    }
  };

  const location = useLocation();

  const [openMenus, setOpenMenus] = useState<Record<string, boolean>>({});

  const submenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const [submenuHeights, setSubmenuHeights] = useState<Record<string, number>>(
    {},
  );

  const isActive = useCallback(
    (path: string) => location.pathname === path || location.pathname === `${path}/`,
    [location.pathname],
  );

  const currentRole = useAuthStore((state) => state.user?.role) as
    | UserRole
    | undefined;

  const hasAccess = (item: IAppRoutesItem) =>
    !item.roles?.length || (!!currentRole && item.roles.includes(currentRole));

  const routes = appRoutes
    .filter(hasAccess)
    .map((route) => ({
      ...route,
      subItems: route.subItems?.filter(hasAccess),
    }))
    .filter(
      (route) => route.path || !route.subItems || route.subItems.length > 0,
    );

  const navItems = routes.filter((item) => item.showInMenu !== false);

  useEffect(() => {
    if (isMobileOpen) {
      document.body.classList.add("overflow-hidden");
    } else {
      document.body.classList.remove("overflow-hidden");
    }

    return () => {
      document.body.classList.remove("overflow-hidden");
    };
  }, [isMobileOpen]);

  useEffect(() => {
    const heights: Record<string, number> = {};

    Object.entries(submenuRefs.current).forEach(([key, el]) => {
      if (el) {
        heights[key] = el.scrollHeight;
      }
    });

    setSubmenuHeights(heights);
  }, [isExpanded, isHovered]);

  const handleSubmenuToggle = (key: string) => {
    setOpenMenus((prev) => ({
      [key]: !prev[key],
    }));
  };

  const handleNavItemClick = () => {
    if (isMobileOpen) {
      toggleMobileSidebar();
    }
  };

  const renderMenuItems = (
    items: IAppRoutesItem[],
    menuType: "main" | "others",
  ) => {
    return (
      <ul
        className="flex flex-col gap-4 text-gray-100 text-[10px]"
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "16px",
          color: "#f3f4f6",
          fontSize: "10px",
        }}
      >
        {items.map((nav, index) => {
          const menuKey = `${menuType}-${index}`;

          const hasSubItems = !!nav.subItems && nav.subItems.length > 0;

          return (
            <li key={nav.name}>
              {hasSubItems ? (
                <>
                  <button
                    onClick={() => handleSubmenuToggle(menuKey)}
                    className={`menu-item group menu-item-inactive cursor-pointer whitespace-nowrap ${
                      !isExpanded && !isHovered
                        ? "lg:justify-center"
                        : "lg:justify-start"
                    }`}
                    style={{
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                      gap: "12px",
                      padding: "8px 12px",
                      fontWeight: 500,
                      borderRadius: "8px",
                      flexDirection: "row-reverse",
                      justifyContent:
                        !isExpanded && !isHovered ? "center" : "flex-start",
                      color: "#f9fafb",
                      backgroundColor: "transparent",
                      border: "0",
                      outline: "none",
                      whiteSpace: "nowrap",
                      cursor: "pointer",
                      textAlign: "right",
                    }}
                  >
                    <span
                      className="menu-item-icon-size menu-item-icon-inactive"
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,

                        fontSize: "20px",

                        color: "#f3f4f6",
                      }}
                    >
                      {nav.icon}
                    </span>

                    {(isExpanded || isHovered || isMobileOpen) && (
                      <>
                        <span
                          className="menu-item-text"
                          style={{
                            color: "#f9fafb",
                            fontSize:"13px",
                            display: "flex",
                            flex: 1,
                            justifyContent: "flex-end",
                            fontWeight: 500,
                            textAlign: "right",
                          }}
                        >
                          {nav.name}
                        </span>

                        <ChevronDownIcon
                          className={`ml-auto w-5 h-5 transition-transform duration-300 ${
                            openMenus[menuKey] ? "rotate-180 text-brand-50" : ""
                          }`}
                          style={{
                            position: "relative",
                            width: "15px",
                            height: "15px",
                            marginLeft: "auto",
                            flexShrink: 0,
                            color: "#eff6ff",

                            transform: openMenus[menuKey]
                              ? "rotate(180deg)"
                              : "rotate(0deg)",
                            transition: "transform 300ms ease",
                          }}
                        />
                      </>
                    )}
                  </button>

                  {(isExpanded || isHovered || isMobileOpen) && (
                    <div
                      ref={(el) => {
                        submenuRefs.current[menuKey] = el;
                      }}
                      className="overflow-hidden transition-all duration-300"
                      style={{
                        overflow: "hidden",
                        transition: "all 300ms ease",
                        height: openMenus[menuKey]
                          ? `${submenuHeights[menuKey] ?? 0}px`
                          : "0px",
                      }}
                    >
                      <ul
                        className="p-1 mt-2 space-y-2"
                        style={{
                          padding: "4px",
                          marginTop: "8px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                        }}
                      >
                        {nav.subItems!.map((subItem) => (
                          <li key={subItem.name} >
                            {subItem.path ? (
                              <Link
                                to={subItem.path}
                                onClick={handleNavItemClick}
                                className={`menu-dropdown-item ${
                                  isActive(subItem.path)
                                    ? "menu-dropdown-item-active"
                                    : "menu-dropdown-item-inactive"
                                }`}
                                style={{
                                  position: "relative",
                                  display: "flex",
                                  alignItems: "center",
                                  borderRadius: "8px",
                                  padding: "10px 12px",
                                  fontSize: "14px",
                                  fontWeight: 500,
                                  backgroundColor: isActive(subItem.path)
                                    ? "#ecf3ff"
                                    : "#293f69",
                                  color: isActive(subItem.path)
                                    ? "#344054"
                                    : "#f9fafb",
                                  textDecoration: "none",
                                  width: "100%",
                                  boxSizing: "border-box",
                                }}
                              >
                                <span
                                  className="flex-1 text-right"
                                  style={{
                                    flex: 1,
                                    textAlign: "right",
                                    fontSize: "11px",
                                    paddingRight: "20px",
                                  }}
                                >
                                  {subItem.name}
                                </span>

                              </Link>
                            ) : (
                              <span
                                className="menu-dropdown-item"
                                style={{
                                  position: "relative",
                                  display: "flex",
                                  borderRadius: "8px",
                                  padding: "10px 12px",
                                  fontSize: "14px",
                                  fontWeight: 500,
                                  backgroundColor: "#293f69",
                                  color: "#f9fafb",
                                }}
                              >
                                {subItem.name}
                              </span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </>
              ) : (
                nav.path && (
                  <Link
                    to={nav.path}
                    onClick={handleNavItemClick}
                    className={`menu-item group ${
                      isActive(nav.path)
                        ? "menu-item-active"
                        : "menu-item-inactive"
                    } ${
                      !isExpanded && !isHovered
                        ? "lg:justify-center"
                        : "lg:justify-start"
                    }`}
                    style={{
                      position: "relative",
                      display: "flex",
                      alignItems: "center",
                      width: "100%",
                      gap: "12px",
                      padding: "8px 12px",
                      fontWeight: 500,
                      borderRadius: "8px",
                      flexDirection: "row-reverse",
                      justifyContent:
                        !isExpanded && !isHovered ? "center" : "flex-start",
                      color: isActive(nav.path) ? "#667085" : "#f9fafb",
                      backgroundColor: isActive(nav.path)
                        ? "rgba(194, 214, 255, 0.6)"
                        : "transparent",
                      textDecoration: "none",
                      boxSizing: "border-box",
                    }}
                  >
                    <span
                      className={`menu-item-icon-size ${
                        isActive(nav.path)
                          ? "menu-item-icon-active"
                          : "menu-item-icon-inactive"
                      }`}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        flexShrink: 0,
                        fontSize: "20px",
                        color: "#f3f4f6",
                      }}
                    >
                      {nav.icon}
                    </span>

                    {(isExpanded || isHovered || isMobileOpen) && (
                      <span
                        className="menu-item-text"
                        style={{
                          color: "#f9fafb",
                          display: "flex",
                          flex: 1,
                          justifyContent: "flex-end",
                          fontWeight: 500,
                          fontSize: "13px",
                          textAlign: "right",
                        }}
                      >
                        {nav.name}
                      </span>
                    )}
                  </Link>
                )
              )}
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <>
      <aside
        className={`fixed flex flex-col lg:mt-0 top-0 bottom-0 px-5 right-0 border-solid border-l-4
        h-screen transition-all duration-300 ease-in-out z-50 border-transparent justify-between text-white
        rounded-bl-2xl rounded-tl-2xl bg-gradient-to-b from-[#8ea2d7] via-[#4469ad] to-[#142034]
        ${
          isExpanded || isMobileOpen
            ? "w-[250px]"
            : isHovered
              ? "w-[250px]"
              : "w-[90px]"
        }
        ${isMobileOpen ? "translate-x-1" : "translate-x-full"} lg:translate-x-0`}
        onMouseEnter={() => !isExpanded && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        style={{
          position: "fixed",
          display: "flex",
          flexDirection: "column",
          top: 0,
          right: 0,
          bottom: 0,
          width: isExpanded || isMobileOpen || isHovered ? "250px" : "90px",
          height: "100vh",
          paddingLeft: "20px",
          paddingRight: "20px",
          zIndex: 50,
          color: "#ffffff",
          borderLeftWidth: "4px",
          borderLeftStyle: "solid",
          borderLeftColor: "transparent",
          borderTopLeftRadius: "1rem",
          borderBottomLeftRadius: "1rem",
          boxSizing: "border-box",
          background: "linear-gradient(to bottom, #8ea2d7, #4469ad, #142034)",
          transition: "width 300ms ease-in-out, transform 300ms ease-in-out",
          transform: isMobileOpen ? "translateX(1px)" : "translateX(0)",
        }}
      >
        <div
          className={`absolute inset-0 z-[-1] rounded-bl-2xl rounded-tl-2xl overflow-hidden
          bg-[url('/public/images/sidebar-backdrop.webp')] bg-no-repeat bg-cover bg-center`}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: -1,
            borderBottomLeftRadius: "1rem",
            borderTopLeftRadius: "1rem",
            overflow: "hidden",
            backgroundImage: "url('/images/sidebar-backdrop.webp')",
            backgroundRepeat: "no-repeat",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        ></div>

        <button
          onClick={handleToggle}
          className={`
            absolute top-24
            ${isExpanded || isHovered || isMobileOpen ? "-left-5" : "-left-5"}
            lg:flex items-center justify-center w-10 h-10 text-gray-700 rounded-full z-50 transition-all duration-300
            hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-gray-800 lg:h-11 lg:w-11 lg:border
            bg-gradient-to-b from-[#8ea2d7] to-[#4469ad] shadow-xl border border-gray-200 hidden
            ${isExpanded || isHovered ? "rotate-0" : "rotate-180"}
          `}
          aria-label="Toggle Sidebar"
          style={{
            position: "absolute",
            top: "96px",
            left: "-20px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "44px",
            height: "44px",
            color: "#F4F6FB",
            borderRadius: "9999px",
            zIndex: 50,
            cursor: "pointer",
            transition: "all 300ms ease",
            background: "linear-gradient(to bottom, #8ea2d7, #4469ad)",
            boxShadow:
              "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
            border: "1px solid #e5e7eb",
            transform:
              isExpanded || isHovered ? "rotate(0deg)" : "rotate(180deg)",
          }}
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            color="#F4F6FB"
            stroke="none"
          >
            <path
              d="M5.80472 5.13807C6.06507 4.87772 6.06507 4.45561 5.80472 4.19526C5.54437 3.93491 5.12226 3.93491 4.86191 4.19526L1.52858 7.5286C1.26823 7.78894 1.26823 8.21106 1.52858 8.4714L4.86191 11.8047C5.12226 12.0651 5.54437 12.0651 5.80472 11.8047C6.06507 11.5444 6.06507 11.1223 5.80472 10.8619L2.94279 8L5.80472 5.13807Z"
              fill="currentColor"
            ></path>

            <path
              d="M11.1381 4.19526C10.8777 3.93491 10.4556 3.93491 10.1952 4.19526C9.93489 4.45561 9.93489 4.87772 10.1952 5.13807L13.0572 8L10.1952 10.8619C9.93489 11.1223 9.93489 11.5444 10.1952 11.8047C10.4556 12.0651 10.4556 12.0651 11.1381 11.8047L14.4714 8.4714C14.7317 8.21106 14.7317 7.78894 14.4714 7.5286L11.1381 4.19526Z"
              fill="currentColor"
            ></path>
          </svg>
        </button>

        <div
          className={`py-2 flex justify-center ${isMobileOpen && "hidden"}`}
          style={{
            paddingTop: "8px",
            paddingBottom: "8px",
            display: isMobileOpen ? "none" : "flex",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <Link to="/">
            {isExpanded || isHovered || isMobileOpen ? (
              <div
                className="w-40 h-40 bg-white mask mask-image"
                style={{
                  width: "160px",
                  height: "160px",
                  backgroundColor: "#ffffff",
                  maskImage: "url(/images/logo/tabrizUniLogo.webp)",
                  WebkitMaskImage: "url(/images/logo/tabrizUniLogo.webp)",
                  maskSize: "contain",
                  WebkitMaskSize: "contain",
                  maskRepeat: "no-repeat",
                  WebkitMaskRepeat: "no-repeat",
                  maskPosition: "center",
                  WebkitMaskPosition: "center",
                }}
              ></div>
            ) : (
              <div
                className="w-16 h-16 bg-white mask mask-image"
                style={{
                  width: "64px",
                  height: "64px",
                  backgroundColor: "#ffffff",
                  maskImage: "url(/images/logo/webbb.svg)",
                  WebkitMaskImage: "url(/images/logo/webbb.svg)",
                  maskSize: "contain",
                  WebkitMaskSize: "contain",
                  maskRepeat: "no-repeat",
                  WebkitMaskRepeat: "no-repeat",
                  maskPosition: "center",
                  WebkitMaskPosition: "center",
                }}
              ></div>
            )}
          </Link>
        </div>

        <div
          className="flex-1 min-h-0 overflow-y-auto no-scrollbar flex flex-col"
          style={{
            flex: "1 1 0%",
            minHeight: 0,
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            scrollbarWidth: "none",
            msOverflowStyle: "none",
          }}
        >
          <nav
            className="mb-6"
            dir="ltr"
            style={{
              marginBottom: "24px",
            }}
          >
            <div
              className="flex flex-col gap-4"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "16px",
              }}
            >
              <div>
                <h2
                  className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-100 ${
                    !isExpanded && !isHovered
                      ? "lg:justify-center"
                      : "justify-start"
                  }`}
                  style={{
                    marginBottom: "16px",
                    fontSize: "12px",
                    textTransform: "uppercase",
                    display: "flex",
                    lineHeight: "20px",
                    color: "#f3f4f6",
                    justifyContent:
                      !isExpanded && !isHovered ? "center" : "flex-start",
                  }}
                >
                  {isExpanded || isHovered || isMobileOpen ? (
                    ""
                  ) : (
                    <FlipHorizontal
                      className="size-6"
                      style={{
                        width: "24px",
                        height: "24px",
                      }}
                    />
                  )}
                </h2>

                {renderMenuItems(navItems, "main")}
              </div>

            </div>
          </nav>
        </div>

        <h1
          className={`mb-4 text-xs uppercase flex font-bold leading-[20px] text-gray-500 ${
            !isExpanded && !isHovered ? "lg:justify-center" : "justify-center"
          }`}
          style={{
            marginBottom: "16px",
            fontSize: "10px",
            textTransform: "uppercase",
            display: "flex",
            lineHeight: "20px",
            color: "#667085",
            justifyContent: "center",
            flexShrink: 0,
          }}
        >
          <a
            href="/"
            style={{
              color: "inherit",
              textDecoration: "none",
            }}
          >
            شبکه برق دانشگاه تبریز
          </a>
        </h1>
      </aside>
    </>
  );
};

export default AppSidebar;
