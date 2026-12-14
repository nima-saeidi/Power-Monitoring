import type { CSSProperties, ReactNode } from "react";

export interface AccordionSection {
  key: string | number;
  label?: ReactNode;
  content?: ReactNode;
}

export interface AntdAccordionFilterProps {
  sections: AccordionSection[];
  collapsible?: "header" | "icon" | boolean;
  onChange?: (key: string | string[]) => void;
  className?: string;
  style?: CSSProperties;
  actions?: ReactNode;
  onApply?: () => void;
  onReset?: () => void;
  showDefaultActions?: boolean;
  applyText?: string;
  resetText?: string;
}
