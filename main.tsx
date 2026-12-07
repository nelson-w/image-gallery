import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./components/app";
import { ErrorBoundary } from "./components/error-boundary";
import { MotionProvider } from "./components/motion-provider";
import settings from "./data/settings.json";
import "./styles.css";

document.title = settings.gallery.pageTitle || document.title;

const root = document.getElementById("root");
if (!root) throw new Error("The application root element is missing.");

createRoot(root).render(
  <StrictMode>
    <ErrorBoundary>
      <MotionProvider><App /></MotionProvider>
    </ErrorBoundary>
  </StrictMode>,
);
