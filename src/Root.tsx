import { HeroUIProvider } from "@heroui/react";
import { StrictMode } from "react";

import App from "@/App.tsx";

/** The app with its providers, shared by the browser and the prerender. */
export function Root() {
  return (
    <StrictMode>
      {/* Honour the OS "reduce motion" setting in every animation. */}
      <HeroUIProvider reducedMotion="user">
        <App />
      </HeroUIProvider>
    </StrictMode>
  );
}
