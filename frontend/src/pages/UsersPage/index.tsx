import { useMemo, useState } from "react";
import {
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  UserRound,
  UsersRound,
  Pencil,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";

import PageHeader from "@/core/components/common/PageHeader";
import PageLoader from "@/core/components/common/PageLoader";
import NoData from "@/core/components/common/NoData";
import { ConfirmationModal } from "@/core/components/confirmationModal";
import { Button, Input } from "@/core/components/ui";
import type { IUser } from "@/features/users/services/interface";
import { useDeleteUserMutation } from "@/features/users/services/mutation";
import { useUsersQuery } from "@/features/users/services/query";

const roleLabel = (role: string) => {
  const labels: Record<string, string> = {
    admin: "مدیر",
    operator: "اپراتور فنی",
    viewer: "ناظر",
    user: "کاربر",
  };
  return labels[role] ?? role;
};

const formatDate = (value: string) => {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : date.toLocaleDateString("fa-IR");
};

export default function UsersPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { data: users = [], isLoading, isError, refetch } = useUsersQuery();
  const { mutateAsync: deleteUser, isPending: isDeleting } =
    useDeleteUserMutation();
  const [search, setSearch] = useState("");
  const [deletingUser, setDeletingUser] = useState<IUser | null>(null);

  const filteredUsers = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return users;
    return users.filter((user) =>
      [user.name, user.email, user.phone_number, roleLabel(user.role)].some(
        (value) => value.toLocaleLowerCase().includes(term),
      ),
    );
  }, [search, users]);

  const openCreate = () => {
    navigate("/users/create");
  };

  const openEdit = (user: IUser) => {
    navigate(`/users/${user.id}/edit`);
  };

  const handleDelete = async () => {
    if (!deletingUser) return;
    try {
      await deleteUser(deletingUser.id);
      setDeletingUser(null);
      await queryClient.invalidateQueries({ queryKey: ["users"] });
    } catch {
    }
  };

  return (
    <div dir="rtl" className="min-h-full w-full p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-[1600px] space-y-6">
        <PageHeader
          title="کاربران"
          description="مدیریت حساب‌ها، نقش‌ها و دسترسی کاربران سامانه"
          icon={<UsersRound size={27} strokeWidth={1.8} />}
          actionLabel="افزودن کاربر"
          actionIcon={<Plus size={19} />}
          onAction={openCreate}
        />

        <section className="rounded-3xl border border-gray-100 bg-white p-4 shadow-sm sm:p-6">
          <div className="mb-5 flex flex-col gap-4 border-b border-gray-100 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-bold text-gray-800">فهرست کاربران</h2>
              <p className="mt-1 text-xs text-gray-500">
                مشاهده و مدیریت حساب‌های ثبت‌شده
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="w-full sm:w-72">
                <Input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="جستجو نام، ایمیل یا شماره..."
                  startContent={<Search size={16} className="text-gray-400" />}
                />
              </div>
              <span className="flex h-9 items-center gap-2 self-start rounded-full bg-gray-50 px-3 text-xs font-medium text-gray-500 sm:self-auto">
                <span className="h-2 w-2 rounded-full bg-primary" />
                {users.length.toLocaleString("fa-IR")} کاربر
              </span>
            </div>
          </div>

          {isLoading && (
            <PageLoader
              compact
              title="در حال دریافت کاربران"
              message="لطفاً کمی صبر کنید..."
            />
          )}

          {isError && !isLoading && (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-center">
              <p className="text-sm font-medium text-gray-700">
                دریافت فهرست کاربران ناموفق بود.
              </p>
              <Button onClick={() => void refetch()}>تلاش دوباره</Button>
            </div>
          )}

          {!isLoading && !isError && users.length === 0 && (
            <NoData
              title="هنوز کاربری ثبت نشده است"
              description="برای شروع، حساب کاربری جدید ایجاد کنید."
              actionLabel="افزودن کاربر"
              onAction={openCreate}
              icon={<UserRound size={28} strokeWidth={1.8} />}
            />
          )}

          {!isLoading &&
            !isError &&
            users.length > 0 &&
            filteredUsers.length === 0 && (
              <div className="flex min-h-52 items-center justify-center text-sm text-gray-500">
                کاربری با این عبارت پیدا نشد.
              </div>
            )}

          {!isLoading && !isError && filteredUsers.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-gray-100">
              <div className="overflow-x-auto">
                <table className="min-w-[900px] w-full text-right text-sm">
                  <thead className="bg-gray-50 text-xs font-semibold text-gray-500">
                    <tr>
                      <th className="px-5 py-4">کاربر</th>
                      <th className="px-5 py-4">شماره تماس</th>
                      <th className="px-5 py-4">نقش</th>
                      <th className="px-5 py-4">پیامک</th>
                      <th className="px-5 py-4">وضعیت</th>
                      <th className="px-5 py-4">تاریخ ایجاد</th>
                      <th className="px-5 py-4">عملیات</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredUsers.map((user) => (
                      <tr
                        key={user.id}
                        className="transition-colors hover:bg-gray-50/70"
                      >
                        <td className="px-5 py-4">
                          <p className="font-semibold text-gray-900">
                            {user.name}
                          </p>
                          <p
                            dir="ltr"
                            className="mt-1 text-right text-xs text-gray-500"
                          >
                            {user.email}
                          </p>
                        </td>
                        <td
                          dir="ltr"
                          className="px-5 py-4 text-right text-gray-600"
                        >
                          {user.phone_number || "—"}
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary">
                            <ShieldCheck size={14} />
                            {roleLabel(user.role)}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-gray-600">
                          {user.sms_notification_enabled ? "فعال" : "غیرفعال"}
                        </td>
                        <td className="px-5 py-4">
                          <span
                            className={`rounded-full px-2.5 py-1 text-xs font-medium ${user.is_active ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"}`}
                          >
                            {user.is_active ? "فعال" : "غیرفعال"}
                          </span>
                          <p className="mt-1 text-xs text-gray-500">
                            {user.failed_login_attempts.toLocaleString("fa-IR")}{" "}
                            ورود ناموفق
                          </p>
                          {user.locked_until &&
                            new Date(user.locked_until).getTime() >
                              Date.now() && (
                              <p className="mt-1 text-xs text-red-500">
                                حساب قفل است
                              </p>
                            )}
                        </td>
                        <td className="px-5 py-4 text-gray-500">
                          {formatDate(user.created_at)}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              title="ویرایش کاربر"
                              aria-label={`ویرایش ${user.name}`}
                              onClick={() => openEdit(user)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-500 transition hover:border-primary-200 hover:bg-primary-50 hover:text-primary"
                            >
                              <Pencil size={16} />
                            </button>
                            <button
                              type="button"
                              title="حذف کاربر"
                              aria-label={`حذف ${user.name}`}
                              onClick={() => setDeletingUser(user)}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-500 transition hover:bg-red-100"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>
      </div>

      <ConfirmationModal
        isOpen={deletingUser !== null}
        title={`آیا از حذف کاربر «${deletingUser?.name ?? ""}» مطمئن هستید؟`}
        isPending={isDeleting}
        onClose={({ didSucceed }) => {
          if (didSucceed) void handleDelete();
          else setDeletingUser(null);
        }}
      />
    </div>
  );
}
