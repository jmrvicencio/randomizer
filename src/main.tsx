import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@/app/index.css";
import { RouterProvider } from "react-router";
import router from "./app/Router.tsx";
import { Provider } from "jotai";
import { appStore } from "./store/AppStore.ts";

const rootEl = document.getElementById("root");
if (!rootEl) throw new Error("Root element #root not found");

createRoot(rootEl).render(
  <StrictMode>
    <Provider store={appStore}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
);
