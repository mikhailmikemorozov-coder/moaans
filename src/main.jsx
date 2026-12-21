import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";
import AppRouter from "./AppRouter";

import { contactGoal, reachGoal } from "./lib/lead";

document.addEventListener("click", event => {
  const link = event.target.closest?.("a[href]");
  const goal = link && contactGoal(link.href);
  if (goal) reachGoal(goal);
}, true);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <HelmetProvider>
        <AppRouter />
      </HelmetProvider>
    </BrowserRouter>
  </StrictMode>
);
