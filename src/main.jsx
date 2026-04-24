import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";

const savedTheme = localStorage.getItem("theme");
if (savedTheme) {
  document.documentElement.setAttribute("data-theme", savedTheme);
}

const removeInitialLoader = () => {
  const loader = document.getElementById("app-loading");

  if (!loader) {
    return;
  }

  requestAnimationFrame(() => {
    loader.classList.add("app-loading--hidden");

    const cleanup = () => {
      loader.remove();
    };

    loader.addEventListener("transitionend", cleanup, { once: true });
    window.setTimeout(cleanup, 700);
  });
};

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

removeInitialLoader();
