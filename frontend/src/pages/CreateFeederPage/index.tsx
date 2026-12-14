import { useParams } from "react-router";
import FeederForm from "@/features/feeders/components/FeederForm";

export default function CreateFeederPage() {
  const { feederId } = useParams();
  return <FeederForm mode={feederId ? "edit" : "create"} />;
}
