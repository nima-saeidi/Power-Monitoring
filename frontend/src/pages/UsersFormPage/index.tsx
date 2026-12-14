import { useParams } from "react-router";
import UserForm from "@/features/users/components/UserForm";

export default function UsersFormPage() {
  const { userId } = useParams();
  const parsedUserId = userId ? Number(userId) : undefined;

  if (
    parsedUserId !== undefined &&
    (!Number.isInteger(parsedUserId) || parsedUserId < 1)
  ) {
    return (
      <div dir="rtl" className="p-8 text-center text-sm text-gray-600">
        شناسه کاربر معتبر نیست.
      </div>
    );
  }

  return <UserForm userId={parsedUserId} />;
}
