import React from "react";

import {
  HiOutlineHome,
  HiOutlineBellAlert,
  HiOutlineChartBar,
  HiOutlineCog6Tooth,
  HiOutlineBuildingOffice2,
  HiOutlineInformationCircle,
  HiOutlineLink,
  HiOutlineMap,
  HiOutlineUsers,
} from "react-icons/hi2";

import {
  PiPlugs,
  PiTreeStructure,
  PiBroadcast,
  PiClockCounterClockwise,
} from "react-icons/pi";
import Developing from "../../../pages/OtherPage/Developing";
import ReportsPage from "@/pages/ReportsPage";
import CreateLinksPage from "@/pages/LinkCreatePage";
import DashboardPage from "@/pages/DashboardPage";
import CreatecampusPage from "@/pages/CreateCampusPage";
import CampusesListPage from "@/pages/CampusesListPage";
import CreatePostsPage from "@/pages/CreatePostsPage";
import MonitoringMapPage from "@/pages/MonitoringMapPage";
import MonitoringHierarchicalPage from "@/pages/MonitoringHierarchicalPage";
import LinksListPage from "@/pages/linksListPage";
import CreatePostsWithTemplatePage from "@/pages/CreatePostWithTemplatePage";
import PostDetailsPage from "../../../pages/PostDetailsPage";
import FeederDetailsPage from "../../../pages/FeederDetailsPage";
import CampusDetailsPage from "../../../pages/CampusDetailsPage";
import CreateFeederPage from "../../../pages/CreateFeederPage";
import FeederListPage from "@/pages/FeederListPage";
import LinkDetailsPage from "../../../pages/LinkDetailsPage";
import UsersPage from "@/pages/UsersPage";
import UsersFormPage from "@/pages/UsersFormPage";
import SettingsPage from "@/pages/SettingsPage";
import ProfilePage from "@/pages/Profile/ProfilePage";
import NotificationsPage from "@/pages/NotificationsPage";
import {
  AuditLogsPage,
  CommandLogsPage,
  DeviceTestLogsPage,
  LogsOverviewPage,
} from "@/pages/LogsPage";
import { UserRole } from "@/zustand/store/authStore";

export { UserRole } from "@/zustand/store/authStore";

export interface IAppRoutesItem {
  name: string;
  path?: string;
  icon?: React.ReactNode;
  element?: React.ReactElement;
  showInMenu?: boolean;
  roles?: UserRole[];
  subItems?: IAppRoutesItem[];
}

export const appRoutes: IAppRoutesItem[] = [
  {
    name: "ویرایش لینک",
    path: "/links/edit/:linkId",
    element: <CreateLinksPage />,
    showInMenu: false,
  },
  {
    name: "جزئیات لینک",
    path: "/links/:linkId",
    element: <LinkDetailsPage />,
    showInMenu: false,
  },
  {
    name: "جزئیات فیدر",
    path: "/feeders/:feederId",
    element: <FeederDetailsPage />,
    showInMenu: false,
  },
  {
    name: "ویرایش پردیس",
    path: "/campuses/:campusId/edit",
    element: <CreatecampusPage />,
    showInMenu: false,
  },
  {
    name: "ویرایش فیدر",
    path: "/feeders/:feederId/edit",
    element: <CreateFeederPage />,
    showInMenu: false,
    roles: [UserRole.ADMIN],
  },
  {
    name: "جزئیات پست",
    path: "/posts/:postId",
    element: <PostDetailsPage />,
    showInMenu: false,
  },
  {
    name: "جزئیات پردیس",
    path: "/campuses/:campusId",
    element: <CampusDetailsPage />,
    showInMenu: false,
    roles: [UserRole.ADMIN],
  },
  {
    name: "ویرایش پست",
    path: "/posts/:postId/edit",
    element: <CreatePostsPage />,
    showInMenu: false,
    roles: [UserRole.ADMIN],
  },
  {
    name: "صفحه اصلی",
    path: "/",
    icon: <HiOutlineHome />,
    element: <DashboardPage />,
    showInMenu: true,
  },
  {
    name: "حساب کاربری",
    path: "/profile",
    element: <ProfilePage />,
    showInMenu: false,
  },
  {
    name: "مانیتورینگ",
    icon: <PiTreeStructure />,
    showInMenu: true,

    subItems: [
      {
        name: "ساختار سلسله مراتبی",
        path: "/monitoring/tree",
        element: <MonitoringHierarchicalPage />,
      },

      {
        name: "نقشه دانشگاه",
        path: "/monitoring/map",
        icon: <HiOutlineMap />,
        element: <MonitoringMapPage />,
      },
    ],
  },

  {
    name: "پردیس‌ها",
    icon: <HiOutlineBuildingOffice2 />,
    roles: [UserRole.ADMIN],
    showInMenu: true,

    subItems: [
      {
        name: "تعریف پردیس",
        path: "/campuses/create",
        element: <CreatecampusPage />,
        roles: [UserRole.ADMIN],
      },

      {
        name: "لیست پردیس ها",
        path: "/campuses",
        element: <CampusesListPage />,
        roles: [UserRole.ADMIN],
      },
    ],
  },

  {
    name: "پست‌ها",
    icon: <PiPlugs />,
    roles: [UserRole.ADMIN],
    showInMenu: true,

    subItems: [
      {
        name: "تعریف پست",
        path: "/posts/create",
        element: <CreatePostsPage />,
        roles: [UserRole.ADMIN],
      },
      {
        name: "بارگذاری پست",
        path: "/posts/createWithTemplate",
        element: <CreatePostsWithTemplatePage />,
        roles: [UserRole.ADMIN],
      },
    ],
  },

  {
    name: "فیدر",
    icon: <PiBroadcast />,
    roles: [UserRole.ADMIN],
    showInMenu: true,
    subItems: [
      {
        name: "تعریف فیدر",
        path: "/feeders/create",
        element: <CreateFeederPage />,
        roles: [UserRole.ADMIN],
      },
      {
        name: "لیست فیدرها",
        path: "/feeders",
        element: <FeederListPage />,
        roles: [UserRole.ADMIN],
      },
    ],
  },

  {
    name: "لینک‌ها",
    icon: <HiOutlineLink />,
    showInMenu: true,

    subItems: [
      {
        name: "تعریف لینک",
        path: "/links/create",
        element: <CreateLinksPage />,
        roles: [UserRole.ADMIN],
      },

      {
        name: "لیست لینک‌ها",
        path: "/links/list",
        element: <LinksListPage />,
      },
    ],
  },

  {
    name: "اعلانات",
    path: "/alarms",
    icon: <HiOutlineBellAlert />,
    element: <NotificationsPage />,
    roles: [UserRole.ADMIN, UserRole.OPERATOR],
    showInMenu: true,
  },

  {
    name: "لاگ‌ها و پایش",
    path: "/logs",
    icon: <PiClockCounterClockwise />,
    element: <LogsOverviewPage />,
    roles: [UserRole.ADMIN],
    showInMenu: true,
  },
  {
    name: "لاگ ممیزی",
    path: "/logs/audit",
    element: <AuditLogsPage />,
    roles: [UserRole.ADMIN],
    showInMenu: false,
  },
  {
    name: "لاگ فرمان‌ها",
    path: "/logs/commands",
    element: <CommandLogsPage />,
    roles: [UserRole.ADMIN],
    showInMenu: false,
  },
  {
    name: "آزمون تجهیزات",
    path: "/logs/device-tests",
    element: <DeviceTestLogsPage />,
    roles: [UserRole.ADMIN],
    showInMenu: false,
  },

  {
    name: "گزارشات و نمودارها",
    path: "/reports",
    icon: <HiOutlineChartBar />,
    element: <ReportsPage />,
    roles: [UserRole.ADMIN, UserRole.OPERATOR],
    showInMenu: true,
  },

  {
    name: "ایجاد کاربر",
    path: "/users/create",
    element: <UsersFormPage />,
    roles: [UserRole.ADMIN],
    showInMenu: false,
  },
  {
    name: "ویرایش کاربر",
    path: "/users/:userId/edit",
    element: <UsersFormPage />,
    roles: [UserRole.ADMIN],
    showInMenu: false,
  },
  {
    name: "کاربران",
    path: "/users",
    icon: <HiOutlineUsers />,
    element: <UsersPage />,
    roles: [UserRole.ADMIN],
    showInMenu: true,
  },

  {
    name: "تنظیمات",
    path: "/settings",
    icon: <HiOutlineCog6Tooth />,
    element: <SettingsPage />,
    roles: [UserRole.ADMIN],
    showInMenu: true,
  },

  {
    name: "درباره سامانه",
    path: "/about",
    icon: <HiOutlineInformationCircle />,
    element: <Developing />,
    showInMenu: true,
  },
];

export const Routes = {
  MAIN: "/",
  SIGNIN: "/signin",

  CAMPUS_CREATE: "/campuses/create",
  CAMPUS_EDIT: "/campuses/:campusId/edit",
  CAMPUS_LIST: "/campuses",
  CAMPUS_DETAILS: "/campuses/:campusId",

  POST_CREATE: "/posts/create",
  POST_DETAILS: "/posts/:postId",

  FEEDER_LIST: "/feeders",
  FEEDER_CREATE: "/feeders/create",
  FEEDER_DETAILS: "/feeders/:feederId",
  FEEDER_EDIT: "/feeders/:feederId/edit",

  LINKS_CREATE: "/links/create",
  LINKS_EDIT: "/links/edit/:linkId",
  LINKS_LIST: "/links/list",
  LINKS_DETAILS: "/links/:linkId",

  USERS: "/users",
  USERS_CREATE: "/users/create",
  USERS_EDIT: "/users/:userId/edit",

  LOGS: "/logs",
  LOGS_AUDIT: "/logs/audit",
  LOGS_COMMANDS: "/logs/commands",
  LOGS_DEVICE_TESTS: "/logs/device-tests",

  REPORTS: "/reports",
};
