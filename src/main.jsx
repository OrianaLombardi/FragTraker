// src/main.jsx  —  Entry point
// Todos los CSS se importan acá, en orden de cascada
import "./styles/index.css"       // reset + variables + animaciones
import "./styles/components.css"  // componentes UI
import "./styles/layout.css"      // sidebar + header + loading
import "./styles/auth.css"        // login + register + verify
import "./styles/pages.css"       // dashboard + matches + stats + leaderboard

import { StrictMode } from "react";
import { createRoot }  from "react-dom/client";
import App             from "./app.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
