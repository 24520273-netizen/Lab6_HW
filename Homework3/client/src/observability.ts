import * as Sentry from "@sentry/react";
import type { RootOptions } from "react-dom/client";

export function initializeObservability(
  dsn: string | undefined,
  environment: string
): RootOptions | undefined {
  const configuredDsn = dsn?.trim();

  if (!configuredDsn) {
    return undefined;
  }

  Sentry.init({
    dsn: configuredDsn,
    environment,

    integrations: [
      Sentry.browserTracingIntegration()
    ],

    tracesSampleRate: 1,
    traceLifecycle: "static",
    dataCollection: {
      userInfo: false,
      cookies: false,
      httpHeaders: false,
      httpBodies: [],
      urlQueryParams: false
    },
    maxBreadcrumbs: 0,
    tracePropagationTargets: [],

    beforeSend(event) {
      delete event.user;
      delete event.request;
      delete event.extra;

      return event;
    }
  });

  return {
    onUncaughtError: Sentry.reactErrorHandler(),
    onCaughtError: Sentry.reactErrorHandler(),
    onRecoverableError: Sentry.reactErrorHandler()
  };
}

