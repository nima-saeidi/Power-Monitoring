import { BarChart3, Bell, Map, ShieldCheck } from "lucide-react";

import { Feature } from "./feature";
import { BluredBox } from "@/core/components/ui/BluredBox";

export default function LeftPanel() {
  const features = [
    {
      icon: <BarChart3 size={22} />,
      title: "مانیتورینگ لحظه‌ای",
      subtitle: "نمایش وضعیت شبکه",
    },
    {
      icon: <Bell size={22} />,
      title: "اعلانات",
      subtitle: "هشدارهای هوشمند",
    },
    {
      icon: <Map size={22} />,
      title: "نقشه و تحلیل",
      subtitle: "مدیریت داده‌ها",
    },
    {
      icon: <ShieldCheck size={22} />,
      title: "امنیت",
      subtitle: "سطوح دسترسی",
    },
  ];

  return (
    <div
      className="
        relative
        flex
        h-full
        w-full
        flex-col
        overflow-hidden
        bg-linear-to-br
        from-[#123c8f]
        via-[#0d2d72]
        to-[#071a46]
        px-8
        py-8
        xl:px-12
      "
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage: "url('/images/login/backGround.png')",
          backgroundRepeat: "no-repeat",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center text-center">
        <img
          src="/images/logo/tabrizUniLogo.webp"
          alt="دانشگاه تبریز"
          className="mx-auto w-32 xl:w-40"
        />

        <h2 className="mt-6 text-2xl font-extrabold leading-relaxed text-white xl:text-3xl">
          سامانه مدیریت و مانیتورینگ
        </h2>

        <p className="mt-3 text-base text-blue-100 xl:text-lg">
          شبکه توزیع برق دانشگاه تبریز
        </p>
      </div>

      <div className="relative z-10 mt-6 w-full">
        <BluredBox width="sm" className="p-4!">
          <div className="grid grid-cols-4 gap-2 xl:gap-4">
            {features.map((item) => (
              <Feature
                key={item.title}
                icon={item.icon}
                title={item.title}
                subtitle={item.subtitle}
              />
            ))}
          </div>
        </BluredBox>
      </div>
    </div>
  );
}
