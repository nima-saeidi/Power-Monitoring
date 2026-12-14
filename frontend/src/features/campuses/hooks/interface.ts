export interface IcampusesubSection {
  name: string;
}

export interface ICampusForm {
  campus_name: string;
  description: string;
  campus_parent: string | { label: string; value: number } | null;
}

export interface ICampusData extends ICampusForm {
  id: number;
}

export interface IUseCampusFormProps {
  mode: "create" | "edit";
  campusId?: number;
  onSuccess?: () => void;
}
