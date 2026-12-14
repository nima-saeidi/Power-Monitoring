import { CreateCampus } from "@/features/campuses/components";
import { useParams } from "react-router";

export default function CreatecampusPage() {
  const { campusId } = useParams();

  return (
    <>
      <CreateCampus
        mode={campusId ? "edit" : "create"}
        campusId={campusId ? Number(campusId) : undefined}
      />
    </>
  );
}
