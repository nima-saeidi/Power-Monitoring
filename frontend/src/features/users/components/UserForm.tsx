import { useEffect, useState } from "react";
import { Mail, Phone, UserRound } from "lucide-react";
import { useNavigate } from "react-router";

import PageLoader from "@/core/components/common/PageLoader";
import { Button, Checkbox, Input } from "@/core/components/ui";
import {
  useUserQuery,
  useUserRolesQuery,
} from "../services/query";
import type {
  IUser,
  IUserCreateDto,
  IUserUpdateDto,
} from "../services/interface";
import {
  useCreateUserMutation,
  useUpdateUserMutation,
} from "../services/mutation";

interface IUserFormProps {
  userId?: number;
}

interface IUserFormState {
  name: string;
  email: string;
  phone_number: string;
  password: string;
  role: string;
  is_active: boolean;
  sms_notification_enabled: boolean;
}

const makeInitialValues = (user: IUser | null): IUserFormState => ({
  name: user?.name ?? "",
  email: user?.email ?? "",
  phone_number: user?.phone_number ?? "",
  password: "",
  role: user?.role ?? "",
  is_active: user?.is_active ?? true,
  sms_notification_enabled: user?.sms_notification_enabled ?? false,
});

export default function UserForm({ userId }: IUserFormProps) {
  const navigate = useNavigate();
  const isEditing = userId !== undefined;
  const {
    data: user,
    isLoading: isUserLoading,
    isError: isUserError,
    refetch,
  } = useUserQuery(userId ?? 0, isEditing);
  const [form, setForm] = useState(() => makeInitialValues(user ?? null));
  const [validationError, setValidationError] = useState("");
  const { data: roles = [], isLoading: isRolesLoading } = useUserRolesQuery();
  const { mutateAsync: create, isPending: isCreating } =
    useCreateUserMutation();
  const { mutateAsync: update, isPending: isUpdating } =
    useUpdateUserMutation();
  const isSubmitting = isCreating || isUpdating;

  useEffect(() => {
    setForm(makeInitialValues(user ?? null));
  }, [user]);

  const setField = <TKey extends keyof IUserFormState>(
    key: TKey,
    value: IUserFormState[TKey],
  ) => setForm((current) => ({ ...current, [key]: value }));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError("");

    if (!form.name.trim() || !form.email.trim() || !form.phone_number.trim()) {
      setValidationError("نام، ایمیل و شماره تماس را وارد کنید.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setValidationError("ایمیل واردشده معتبر نیست.");
      return;
    }
    if (!isEditing && !form.password) {
      setValidationError("رمز عبور را وارد کنید.");
      return;
    }
    if (form.password && form.password.length < 8) {
      setValidationError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
      return;
    }
    if (!form.role) {
      setValidationError("نقش کاربر را انتخاب کنید.");
      return;
    }

    const commonFields = {
      name: form.name.trim(),
      email: form.email.trim(),
      phone_number: form.phone_number.trim(),
      role: form.role,
      is_active: form.is_active,
      sms_notification_enabled: form.sms_notification_enabled,
    };

    try {
      if (userId !== undefined) {
        const dto: IUserUpdateDto = {
          ...commonFields,
          ...(form.password ? { password: form.password } : {}),
        };
        await update({ userId, dto });
      } else {
        const dto: IUserCreateDto = {
          ...commonFields,
          password: form.password,
        };
        await create(dto);
      }
      navigate("/users");
    } catch {
    }
  };

  const availableRoles =
    user?.role && !roles.some((role) => role.value === user.role)
      ? [...roles, { value: user.role, label: user.role }]
      : roles;

  if (isEditing && isUserLoading) {
    return (
      <PageLoader
        title="در حال دریافت اطلاعات کاربر"
        message="لطفاً صبر کنید..."
      />
    );
  }

  if (isEditing && (isUserError || !user)) {
    return (
      <div
        dir="rtl"
        className="flex min-h-[420px] flex-col items-center justify-center gap-4 p-6 text-center"
      >
        <p className="text-sm text-gray-600">اطلاعات کاربر دریافت نشد.</p>
        <div className="flex gap-3">
          <Button variant="flat" onClick={() => navigate("/users")}>
            بازگشت
          </Button>
          <Button onClick={() => void refetch()}>تلاش دوباره</Button>
        </div>
      </div>
    );
  }

  return (
    <div dir="rtl" className="w-full min-h-full p-4 sm:p-6 lg:p-8">
      <div className="mx-auto w-full max-w-5xl overflow-hidden rounded-3xl border border-gray-200 bg-white shadow-sm">
        <header className="flex items-center gap-4 border-b border-gray-100 bg-gradient-to-l from-primary-50 to-white px-6 py-5 sm:px-8">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-100 text-primary-700">
            <UserRound size={25} />
          </div>
          <div>
            <h1 className="text-base font-bold text-gray-800">
              {isEditing ? "ویرایش کاربر" : "افزودن کاربر"}
            </h1>
            <p className="mt-1 text-xs text-gray-500">
              اطلاعات حساب و سطح دسترسی را تنظیم کنید.
            </p>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-7 p-5 sm:p-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <Input
              label="نام و نام خانوادگی"
              value={form.name}
              onChange={(event) => setField("name", event.target.value)}
              startContent={<UserRound size={16} className="text-gray-400" />}
              isRequired
            />
            <Input
              label="ایمیل"
              value={form.email}
              onChange={(event) => setField("email", event.target.value)}
              startContent={<Mail size={16} className="text-gray-400" />}
              direction="ltr"
              isRequired
            />
            <Input
              label="شماره تماس"
              value={form.phone_number}
              onChange={(event) => setField("phone_number", event.target.value)}
              startContent={<Phone size={16} className="text-gray-400" />}
              direction="ltr"
              isRequired
            />
            <Input
              label={isEditing ? "رمز عبور جدید (اختیاری)" : "رمز عبور"}
              type="password"
              value={form.password}
              onChange={(event) => setField("password", event.target.value)}
              direction="ltr"
              isRequired={!isEditing}
            />
            <label className="flex flex-col gap-2 text-xs font-medium text-gray-600">
              نقش کاربر
              <select
                value={form.role}
                onChange={(event) => setField("role", event.target.value)}
                disabled={isRolesLoading || isSubmitting}
                className="h-10 rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-800 outline-none transition focus:border-primary"
                required
              >
                <option value="" disabled>
                  {isRolesLoading ? "در حال دریافت نقش‌ها..." : "انتخاب نقش"}
                </option>
                {availableRoles.map((role) => (
                  <option key={role.value} value={role.value}>
                    {role.label}
                  </option>
                ))}
              </select>
            </label>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-3 md:pt-6">
              <Checkbox
                isChecked={form.is_active}
                onChange={() => undefined}
                onValueChange={(checked) => setField("is_active", checked)}
                isDisabled={isSubmitting}
              >
                حساب فعال
              </Checkbox>
              <Checkbox
                isChecked={form.sms_notification_enabled}
                onChange={() => undefined}
                onValueChange={(checked) =>
                  setField("sms_notification_enabled", checked)
                }
                isDisabled={isSubmitting}
              >
                دریافت اعلان پیامکی
              </Checkbox>
            </div>
          </div>

          {validationError && (
            <p role="alert" className="text-sm text-danger">
              {validationError}
            </p>
          )}

          <footer className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">
            <Button
              variant="flat"
              onClick={() => navigate("/users")}
              isDisabled={isSubmitting}
            >
              انصراف
            </Button>
            <Button
              type="submit"
              isLoading={isSubmitting}
              isDisabled={isRolesLoading || availableRoles.length === 0}
              className="sm:min-w-40"
            >
              {isEditing ? "ذخیره تغییرات" : "ثبت کاربر"}
            </Button>
          </footer>
        </form>
      </div>
    </div>
  );
}
