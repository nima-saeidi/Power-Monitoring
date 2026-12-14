export const API_ROUTES = {
  auth: {
    login: "auth/login",
    me: "auth/me",
    changePassword: "/auth/change-password",
  },

  campuses: {
    main: "/locations",
    flat: "/locations/flat",
    item: (campusesId: number) => `/locations/${campusesId}`,
    create: "/locations/campus-with-subsections",
    root: "/locations/root",
  },

  posts: {
    main: "/posts",
    item: (postId: number) => `/posts/${postId}`,
  },

  links: {
    main: "/links",
    item: (linkId: number) => `/links/${linkId}`,
    chart: (linkId: number) => `/links/${linkId}/chart`,
  },

  feeders: {
    main: "/feeders",
    item: (feederId: number) => `/feeders/${feederId}`,
    command: (feederId: number) => `/feeders/${feederId}/command`,
    downLoadTemplate: "/feeders/download-template",
    importExel: "/feeders/import-excel",
  },

  telemetry: {
    activeFeeders: "/telemetry/feeders",
    latest: (feederId: number) => `/telemetry/latest/${feederId}`,
    history: (feederId: number) => `/telemetry/history/${feederId}`,
    chart: (feederId: number) => `/telemetry/chart/${feederId}`,
    forecast: (feederId: number) => `/telemetry/forecast/${feederId}`,
    energy: "/telemetry/energy",
    report: (fmt: "excel" | "pdf") => `/telemetry/report/${fmt}`,
  },

  users: {
    main: "/users",
    item: (userId: number) => `/users/${userId}`,
    roles: "/users/roles/list",
    forgetPass: "/users/forgot-password",
    verifyCode: "/users/verify-code",
    resetPassword: "/users/reset-password",
  },

  notifications: {
    main: "/notifications/",
    read: "/notifications/read",
    readAll: "/notifications/read-all",
    preferences: "/notifications/preferences",
    dismiss: (notificationId: number) =>
      `/notifications/dismiss/${notificationId}`,
  },

  setting: {
    main: "/settings/",
  },

  dashboard: {
    summary: "/dashboard/summary",
    live: "/dashboard/live",
  },

  auditLogs: {
    main: "/audit-logs/",
    search: "/audit-logs/search",
    filtersMeta: "/audit-logs/meta/filters",
    item: (logId: number) => `/audit-logs/${logId}`,
    userActivity: (userId: number) => `/audit-logs/user/${userId}/activity`,
  },

  commandLogs: {
    main: "/command-logs/",
    failed: "/command-logs/failed",
  },

  testLogs: {
    main: "/test-logs/",
  },
} as const;
