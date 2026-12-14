import React from "react";

interface AuthLayoutProps {
  children: React.ReactNode;
}

export default function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div
      className="
        relative
        flex
        h-dvh
        w-full
        items-stretch
        justify-center
        overflow-hidden
        bg-linear-to-br
        from-[#eef3ff]
        via-white
        to-[#e6edff]
        sm:items-center
        sm:p-6
        lg:p-10
        dark:from-gray-950
        dark:via-gray-900
        dark:to-gray-950
      "
    >
      <div className="pointer-events-none absolute -top-32 -right-32 h-80 w-80 rounded-full bg-[#1d4eb0]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -left-32 h-80 w-80 rounded-full bg-[#123c8f]/10 blur-3xl" />

      <div className="relative z-10 flex h-full w-full sm:h-auto sm:max-h-full sm:max-w-xl lg:max-w-6xl">
        {children}
      </div>
    </div>
  );
}
