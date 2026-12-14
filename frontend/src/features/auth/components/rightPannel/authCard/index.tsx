import { motion } from "framer-motion";
import SignInForm from "..";
import ForgotPassword from "../forgetPassword";

interface IAuthCardProps {
  mode: "login" | "forgot";
  onChangeMode: (mode: "login" | "forgot") => void;
}

export default function AuthCard({ mode, onChangeMode }: IAuthCardProps) {
  const isLogin = mode === "login";

  return (
    <div
      className="relative w-full"
      style={{
        perspective: "1200px",
      }}
    >
      <motion.div
        className="relative w-full"
        animate={{
          rotateY: isLogin ? 0 : 180,
        }}
        transition={{
          duration: 0.6,
          ease: [0.4, 0, 0.2, 1],
        }}
        style={{
          transformStyle: "preserve-3d",
        }}
      >
        <div
          className={`relative w-full ${
            isLogin ? "z-20 pointer-events-auto" : "z-0 pointer-events-none"
          }`}
          style={{
            backfaceVisibility: "hidden",
          }}
        >
          <SignInForm onForgotPassword={() => onChangeMode("forgot")} />
        </div>

        <div
          className={`absolute inset-0 w-full ${
            !isLogin ? "z-20 pointer-events-auto" : "z-0 pointer-events-none"
          }`}
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <ForgotPassword onBack={() => onChangeMode("login")} />
        </div>
      </motion.div>
    </div>
  );
}
