import React, { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router";
import Badge from "../../core/components/ui/badge/Badge";
import Loader from "../../core/components/ui/Loader/Loader";
import Input from "../../core/components/form/input";

import { toast } from "react-toastify";
import { Modal } from "../../core/components/ui/Modal";
import { useAuthStore } from "../../zustand/store/authStore";
import { User, User2, User2Icon } from "lucide-react";
import { Button } from "@/core/components/ui/Button";

const InfoItem: React.FC<{ label: string; value?: string | number | null }> = ({
  label,
  value,
}) => (
  <div className="flex flex-col gap-1">
    <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
    <p className="text-sm font-medium text-gray-800 dark:text-white/90 break-words">
      {value ?? "—"}
    </p>
  </div>
);

const formatDateTime = (value?: string) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const buildInitials = (name: string) => {
  const parts = name.trim().split(/\s+/).slice(0, 2);
  if (!parts.length) return "?";
  return parts.map((word) => word[0]?.toUpperCase() ?? "").join("");
};

const ProfilePage: React.FC = () => {
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const [passwords, setPasswords] = useState({
    newPassword: "",
    confirmPassword: "",
  });
  const [passwordError, setPasswordError] = useState<string>("");
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false);
  const [profileForm, setProfileForm] = useState({
    username: "",
  });

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwords.newPassword || passwords.confirmPassword) {
      if (passwords.newPassword !== passwords.confirmPassword) {
        setPasswordError("رمزهای عبور مطابقت ندارند.");
        toast.error("رمزهای عبور یکسان نیستند.");
        return;
      }
      if (passwords.newPassword.length < 8) {
        setPasswordError("رمز عبور باید حداقل ۸ کاراکتر باشد.");
        toast.error("رمز عبور کوتاه است.");
        return;
      }
    }

  };

  return (
    <div className="space-y-6">

      {true && (
        <div className="space-y-5">

          <div className="grid gap-4 xl:grid-cols-3">
            <div className="p-5 space-y-4 border border-gray-200 rounded-2xl shadow-sm dark:border-gray-800 dark:bg-gray-900/40 xl:col-span-2">
              <h4 className="text-base font-semibold text-gray-800 dark:text-white/90">
                اطلاعات تماس و ورود
              </h4>
              <div className="flex justify-end">
                <Button
                  size="sm"
                  variant="bordered"
                  onClick={() => setIsProfileModalOpen(true)}
                >
                  ویرایش پروفایل
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default ProfilePage;

export const ProfileQuickAccess: React.FC = () => {
  return (
    <div className="flex items-center gap-2">
      <div className=" text-[#475467]">
        <User2Icon size={18} />
      </div>
      <p className="text-[#475467] text-xs">
        <Link to="/profile">حساب کاربری</Link>
      </p>
    </div>
  );
};
