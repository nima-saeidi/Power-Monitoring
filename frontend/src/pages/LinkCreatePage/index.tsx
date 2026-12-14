import CreateLink from "@/features/links/components/createLink";
import { useNavigate, useParams, useSearchParams } from "react-router";

export default function CreateLinksPage() {
  const navigate = useNavigate();
  const { linkId: routeLinkId } = useParams();
  const [searchParams] = useSearchParams();
  const linkIdParam = routeLinkId ?? searchParams.get("linkId");
  const linkId = linkIdParam ? Number(linkIdParam) : undefined;
  const editLinkId =
    linkId !== undefined && Number.isInteger(linkId) && linkId > 0
      ? linkId
      : undefined;
  const isEditMode = editLinkId !== undefined;

  return (
    <>
      <CreateLink
        mode={isEditMode ? "edit" : "create"}
        linkId={editLinkId}
        onSuccess={() => navigate("/links/list")}
      />
    </>
  );
}
