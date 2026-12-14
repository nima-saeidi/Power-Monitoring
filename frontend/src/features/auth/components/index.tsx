import { useState } from "react";
import LeftPanel from "./leftPannel";
import AuthCard from "./rightPannel/authCard";

export default function SignIn() {
  const [mode, setMode] = useState<"login" | "forgot">("login");

  return (
    <div
      className="
        flex
        h-full
        w-full
        flex-col
        overflow-hidden
        sm:h-auto
        sm:max-h-[calc(100dvh-3rem)]
        bg-white
        sm:rounded-3xl
        sm:border
        sm:border-primary-50
        sm:shadow-2xl
        lg:h-[min(640px,calc(100dvh-5rem))]
        lg:flex-row
        dark:bg-gray-900
        dark:sm:border-gray-800
      "
    >
      <div
        className="
          relative
          overflow-hidden
          bg-linear-to-br
          from-[#123c8f]
          via-[#0d2d72]
          to-[#071a46]
          shrink-0
          px-6
          pt-6
          pb-12
          text-center
          [@media(max-height:640px)]:pt-4
          [@media(max-height:640px)]:pb-10
          lg:hidden
        "
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage: "url('/images/login/backGround.png')",
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="relative z-10 flex flex-col items-center gap-2">
          <img
            src="/images/logo/tabrizUniLogo.webp"
            alt="دانشگاه تبریز"
            className="w-16 sm:w-20 [@media(max-height:640px)]:w-12"
          />
          <h2 className="text-base font-extrabold text-white sm:text-lg">
            سامانه مدیریت و مانیتورینگ
          </h2>
          <p className="text-sm text-blue-100">شبکه توزیع برق دانشگاه تبریز</p>
        </div>
      </div>

      <div
        className="
          relative
          z-10
          -mt-8
          flex
          min-h-0
          flex-1
          flex-col
          rounded-t-3xl
          bg-white
          lg:mt-0
          lg:w-1/2
          lg:rounded-none
          lg:bg-[#fafbff]
          dark:bg-gray-900
        "
      >
        <div
          className="
            flex
            flex-1
            items-center
            justify-center
            px-6
            py-6
            sm:px-10
            sm:py-8
            lg:px-14
            xl:px-20
          "
        >
          <div className="w-full max-w-md">
            <AuthCard mode={mode} onChangeMode={setMode} />
          </div>
        </div>

        <div className="shrink-0 pb-4 text-center [@media(max-height:640px)]:hidden">
          <p className="text-sm text-gray-400">© دانشگاه تبریز</p>
          <p className="mt-1 text-xs text-gray-300">Version 1.0.0</p>
        </div>
      </div>

      <div className="hidden lg:flex lg:w-1/2">
        <LeftPanel />
      </div>
    </div>
  );
}
