import { BrowserRouter as Router, Routes, Route } from "react-router";
import AppLayout from "./layout/appLayout";
import { ScrollToTop } from "./core/components/common/ScrollToTop";
import ProtectedRoute from "./features/auth/ProtectedRoute";
import { Bounce, ToastContainer } from "react-toastify";

import NotFound from "./pages/OtherPage/NotFound";
import SignInPage from "./pages/AuthPage";
import { appRoutes } from "./core/routes/appRoutes";
import { QueryClientProvider } from "./core/lib/react-query";
import { HeroUiProvider } from "./core/lib/heroui/provider";
import React from "react";
import GlobalRealtimeProvider from "./features/alerts/GlobalRealtimeProvider";
import { registerAppRoutes } from "./core/routes/appPathGuard";

registerAppRoutes(appRoutes);

export default function App() {
  return (
    <QueryClientProvider>
      <HeroUiProvider>
        <ToastContainer
          autoClose={3000}
          hideProgressBar
          newestOnTop={false}
          closeOnClick={false}
          rtl={false}
          pauseOnFocusLoss={false}
          draggable
          pauseOnHover={false}
          theme="light"
          transition={Bounce}
          style={{ zIndex: 100000 }}
        />

        <Router>
          <ScrollToTop />
          <GlobalRealtimeProvider />

          <Routes>
            <Route element={<AppLayout />}>
              {appRoutes.map((route) => (
                <React.Fragment key={route.name}>
                  {route.path && route.element && (
                    <Route
                      path={route.path}
                      element={
                        <ProtectedRoute roles={route.roles}>
                          {route.element}
                        </ProtectedRoute>
                      }
                    />
                  )}

                  {route.subItems?.map((subItem) => (
                    <Route
                      key={subItem.path}
                      path={subItem.path}
                      element={
                        <ProtectedRoute roles={subItem.roles}>
                          {subItem.element}
                        </ProtectedRoute>
                      }
                    />
                  ))}
                </React.Fragment>
              ))}
            </Route>

            <Route path="/signin" element={<SignInPage />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Router>
      </HeroUiProvider>
    </QueryClientProvider>
  );
}
