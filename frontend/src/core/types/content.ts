export type Theme = "light" | "dark";

export interface SidebarContextType {
  isExpanded: boolean;
  isMobileOpen: boolean;
  isHovered: boolean;
  activeItem: string | null;
  openSubmenu: string | null;
  toggleSidebar: () => void;
  toggleMobileSidebar: () => void;
  setIsHovered: (value: boolean) => void;
  setActiveItem: (value: string | null) => void;
  toggleSubmenu: (item: string) => void;
}

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}
