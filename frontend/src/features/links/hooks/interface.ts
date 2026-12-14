
export interface ILinkCreateUpdateForm {
  name: string;
  post1: string | number | { label: string; value: string | number };
  post2: string | number | { label: string; value: string | number };
  cable_type: string;
  cross_section: number;
  allowed_current: number;

  current: string;
  activePower: string;
  reactivePower: string;
}