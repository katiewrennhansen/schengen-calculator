import "./index.css";

import { HeroUIProvider } from "@heroui/react";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    {/* Honour the OS "reduce motion" setting in every animation. */}
    <HeroUIProvider reducedMotion="user">
      <App />
    </HeroUIProvider>
  </StrictMode>,
);
