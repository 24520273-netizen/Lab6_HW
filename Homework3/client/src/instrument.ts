import {
  initializeObservability
} from "./observability";

export const rootOptions = initializeObservability(
  import.meta.env.VITE_SENTRY_DSN,
  import.meta.env.MODE
);
