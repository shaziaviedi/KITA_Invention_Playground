import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import { applyPalette } from "./styles/palette";
import "./styles/tokens.css";
import "./styles/global.css";
import "./styles/home.css";
import "./styles/editor.css";
applyPalette();
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
