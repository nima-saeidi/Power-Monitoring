import { TGetLinkResult } from "@/features/links/services/interface";

export interface ILinkAccordionItemProps {
  link: TGetLinkResult;
  index: number;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  isDeletePending: boolean;
  isUpdateLinksPending: boolean;
}
