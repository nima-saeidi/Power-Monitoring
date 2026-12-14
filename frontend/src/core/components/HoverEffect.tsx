import React, { useState } from "react";
import type { HoverEffectProps } from "../types/ui";

const HoverEffect: React.FC<HoverEffectProps> = ({
  children,
  className = "",
}) => {
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = () => {
  };

  return (
    <div
      className={`relative group ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onMouseMove={handleMouseMove}
    >
      {children}
      {isHovered && (
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-300"
          style={{
            boxShadow: `0 0 30px 5px rgba(59, 130, 246, 0.5)`,
            borderRadius: "inherit",
            opacity: 0.8,
            transform: "scale(1.02)",
            zIndex: 0,
          }}
        />
      )}
    </div>
  );
};

export default HoverEffect;
