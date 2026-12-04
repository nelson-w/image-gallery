import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./components/app";
import { ErrorBoundary } from "./components/error-boundary";
import { MotionProvider } from "./components/motion-provider";
import "./styles.css";

const root = document.getElementById("root");
if (!root) throw new Error("The application root element is missing.");

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <MotionProvider><App /></MotionProvider>
    </ErrorBoundary>
  </StrictMode>,
);
