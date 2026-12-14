export interface IcampusAccordionItemProps {
  campus: any;
  index: number;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  isDeletePending: boolean;
}
