import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "swiper/swiper-bundle.css";
import "flatpickr/dist/flatpickr.css";
import App from "./App.tsx";
import { ThemeProvider } from "./context/ThemeContext.tsx";
import { AppWrapper } from "./core/components/common/PageMeta.tsx";
import { ToastProvider } from "./core/components/ui/index.ts";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <AppWrapper>
        <ToastProvider />
        <App />
      </AppWrapper>
    </ThemeProvider>
  </StrictMode>,
);
