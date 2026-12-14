import { Building2, GraduationCap } from "lucide-react";

import CreateUpdateCampusForm from "./form";

interface CreateCampusProps {
  mode?: "create" | "edit";
  campusId?: number;
}

export default function CreateCampus({
  mode = "create",
  campusId,
}: CreateCampusProps) {
  const isEdit = mode === "edit";

  return (
    <div className="w-full min-h-full p-5">
      <div
        className="
          overflow-hidden
          rounded-3xl
          border
          border-gray-200
          bg-white
          shadow-sm
        "
      >
        <div
          className="
            flex
            items-center
            justify-between
            border-b
            border-gray-100
            px-8
            py-6
            bg-gradient-to-l
            from-primary-50
            to-white
          "
        >
          <div className="flex items-center gap-4">
            <div
              className="
                flex
                h-14
                w-14
                items-center
                justify-center
                rounded-2xl
                bg-primary-100
                text-primary-700
              "
            >
              <Building2 size={28} />
            </div>

            <div>
              <h1
                className="
                  text-sm
                  font-bold
                  text-gray-800
                "
              >
                    {isEdit ? "ویرایش پردیس" : "تعریف پردیس"}
              </h1>

              <p
                className="
                  mt-1
                  text-xs
                  text-gray-500
                "
              >
                {isEdit
                  ? "ویرایش اطلاعات پردیس دانشگاه"
                  : "ایجاد و مدیریت اطلاعات پردیس دانشگاه"}
              </p>
            </div>
          </div>
        </div>

        <div
          className="
            grid
            grid-cols-1
            xl:grid-cols-[320px_1fr]
            gap-8
            p-8
          "
        >
          <div
            className="
              relative
              overflow-hidden
              rounded-3xl
              bg-gradient-to-br
              from-primary-100
              via-primary-50
              to-white
              min-h-[420px]
              flex
              items-center
              justify-center
            "
          >
            <div
              className="
                absolute
                top-5
                right-5
                flex
                items-center
                gap-2
                rounded-full
                bg-white/80
                px-4
                py-2
                text-xs
                font-medium
                text-gray-600
                backdrop-blur
              "
            >
              <GraduationCap size={16} />
              دانشگاه تبریز
            </div>

            <img
              src="/images/campus/tabrizUniElectric.webp"
              alt="tabrizUni"
              className="
                w-72
                opacity-50
                transition
                duration-300
                hover:scale-105
              "
            />

            <div
              className="
                absolute
                bottom-0
                left-0
                right-0
                bg-gradient-to-t
                from-white/80
                to-transparent
                p-6
              "
            >
              <p
                className="
                  text-center
                  text-sm
                  text-gray-600
                "
              >
                {isEdit
                  ? "اطلاعات پردیس را ویرایش کنید"
                  : "اطلاعات پردیس جدید را ثبت کنید"}
              </p>
            </div>
          </div>

          <div
            className="
              rounded-3xl
              border
              border-gray-100
              bg-gray-50/50
              p-6
              lg:p-8
            "
          >
            <CreateUpdateCampusForm mode={mode} campusId={campusId} />
          </div>
        </div>
      </div>
    </div>
  );
}
