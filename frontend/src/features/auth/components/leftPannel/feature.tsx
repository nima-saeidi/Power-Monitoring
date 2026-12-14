export function Feature({
  icon,
  title,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-2 text-center">
      <div
        className="
          flex
          h-12
          w-12
          items-center
          justify-center
          rounded-2xl
          bg-[#1d4eb0]
          text-white
          shadow-lg
          ring-1
          ring-white/20
          xl:h-14
          xl:w-14
        "
      >
        {icon}
      </div>

      <p className="text-[11px] leading-5 text-white xl:text-xs">{title}</p>
    </div>
  );
}
