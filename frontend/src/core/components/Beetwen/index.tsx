import { ArrowLeftRight } from "lucide-react";
import React from "react";

const BeetwenTwoinput = () => {
  return (
    <div className="flex items-center">
      <div className="rounded-full w-8 h-4 border-3 border-primary-400"></div>
      <div className="rounded-full w-full h-1  border-t-2 border-dashed border-primary-400"></div>
      <div className="flex items-center justify-center rounded-full w-35 h-14 bg-primary-100 text-primary-600">
        <ArrowLeftRight  size={30} />
      </div>
      <div className="rounded-full w-full h-1  border-t-2 border-dashed border-primary-400"></div>
      <div className="rounded-full w-8 h-4 border-3 border-primary-400"></div>
    </div>
  );
};

export default BeetwenTwoinput;
