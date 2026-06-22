import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App.jsx";
import "./index.css";
import { ThemeProvider } from "./context/ThemeContext";
import { GoogleOAuthProvider } from "@react-oauth/google";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ThemeProvider> 
      <GoogleOAuthProvider clientId="100174243787-vio6esqnajbum0jnca0ofdgn65mtq9up.apps.googleusercontent.com">
      <App />
    </GoogleOAuthProvider></ThemeProvider>
  </React.StrictMode>
);