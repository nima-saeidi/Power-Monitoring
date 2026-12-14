import { Link, useLocation } from "react-router";
import { HiOutlineChevronLeft } from "react-icons/hi2";

import { appRoutes } from "@/core/routes/appRoutes";

interface IBreadcrumbItem {
  name: string;
  path?: string;
  label?: string;
}

interface BreadcrumbProps {
  items?: IBreadcrumbItem[];
  showHomeIcon?: boolean;
}

export default function Breadcrumb({
  items,
  showHomeIcon = false,
}: BreadcrumbProps) {
  const location = useLocation();

  const breadcrumbItems: IBreadcrumbItem[] = items?.length
    ? items.map((item) => ({
        name: item.name ?? item.label ?? "",
        path: item.path,
      }))
    : [];

  if (!items?.length) {
    const currentPath = location.pathname;
    const homeRoute = appRoutes.find((route) => route.path === "/");

    if (homeRoute) {
      breadcrumbItems.push({ name: homeRoute.name, path: "/" });
    }

    for (const route of appRoutes) {
      if (route.path === currentPath) {
        if (route.path !== "/") {
          breadcrumbItems.push({ name: route.name, path: route.path });
        }
        break;
      }

      const subRoute = route.subItems?.find(
        (subItem) => subItem.path === currentPath,
      );

      if (subRoute) {
        breadcrumbItems.push({ name: route.name });
        breadcrumbItems.push({ name: subRoute.name, path: subRoute.path });
        break;
      }
    }
  }

  return (
    <nav aria-label="breadcrumb" className="flex items-center gap-2 text-sm">
      {breadcrumbItems.map((item, index) => {
        const isLast = index === breadcrumbItems.length - 1;
        const label = item.name ?? item.label ?? "";

        return (
          <div key={`${label}-${index}`} className="flex items-center gap-2">
            {item.path && !isLast ? (
              <Link
                to={item.path}
                className="text-gray-500 transition-colors hover:text-primary"
              >
                {showHomeIcon && index === 0 ? (
                  <span className="inline-flex items-center gap-1">
                    🏠 {label}
                  </span>
                ) : (
                  label
                )}
              </Link>
            ) : (
              <span
                className={
                  isLast ? "font-medium text-primary text-xs" : "text-gray-500 text-xs"
                }
              >
                {label}
              </span>
            )}

            {!isLast && (
              <HiOutlineChevronLeft size={10} className="text-gray-400 " />
            )}
          </div>
        );
      })}
    </nav>
  );
}
