import React from "react";

const AppFooter: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <div className="fixed right-0 bottom-0 flex justify-center w-full items-center">
      <footer
        className=" text-gray-300 pb-2  px-4 sm:px-6 lg:px-8 text-center   pt-1 bg-[#F9FAFB] w-full"
        dir="rtl"
      >
        <div className="mx-auto ">
          <p className="text-xs text-gray-400 ">
            کلیه حقوق این وب‌سایت، محتوا و نرم‌افزار متعلق به دانشگاه تبریز است.
            هرگونه بهره‌برداری، کپی‌برداری و نشر مطالب بدون مجوز کتبی ممنوع
            می‌باشد. &copy; {currentYear}
          </p>
        </div>
      </footer>
    </div>
  );
};

export default AppFooter;
