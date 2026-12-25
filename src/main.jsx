import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import "./index.css";
import AppRouter from "./AppRouter";

import { CookieChoice } from "./components/CookieChoice";
import { startAnalytics } from "./lib/analytics";
import { contactGoal, reachGoal } from "./lib/lead";

startAnalytics();
document.addEventListener("click", event => {
  const link = event.target.closest?.("a[href]");
  const goal = link && contactGoal(link.href);
  if (goal) reachGoal(goal);
}, true);

// Vite supplies metadata for crawlers. Remove those static copies once
// React takes over so the previous page cannot keep its canonical URL.
document.head.querySelectorAll(
  'title, link[rel="canonical"], meta[name="description"], meta[property="og:title"], ' +
  'meta[property="og:description"], meta[property="og:image"], meta[property="og:type"], meta[property="og:url"]'
).forEach(tag => tag.remove());

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <HelmetProvider>
        <AppRouter />
        <CookieChoice />
      </HelmetProvider>
    </BrowserRouter>
  </StrictMode>
);
