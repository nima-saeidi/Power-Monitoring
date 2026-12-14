import type { ReactNode } from "react";

export interface TabItemProps {
  key?: string | number;
  title?: ReactNode;
  id?: string;
  href?: string;
  isDisabled?: boolean;
  children?: ReactNode;
}

export const TabItem = (_props: TabItemProps) => null;

export default TabItem;
