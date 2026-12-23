import { rootOptions } from "./instrument";
import "./style.css";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";

import {
  createDashboardSubscriber
} from "./realtime";

const subscribe = createDashboardSubscriber(
  import.meta.env.VITE_PUSHER_KEY,
  import.meta.env.VITE_PUSHER_CLUSTER
);

const root = document.getElementById("root");

if (!root) {
  throw new Error("Missing React root element");
}

createRoot(root, rootOptions).render(
  <StrictMode>
    <App subscribe={subscribe} />
  </StrictMode>
);
