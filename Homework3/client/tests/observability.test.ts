import { describe, expect, it, vi } from "vitest";

const sentry = vi.hoisted(() => ({
  init: vi.fn(),

  browserTracingIntegration: vi.fn(() => ({
    name: "BrowserTracing"
  })),

  reactErrorHandler: vi.fn(() => vi.fn())
}));

vi.mock("@sentry/react", () => sentry);

import {
  initializeObservability
} from "../src/observability";

const dsn = "https://public@example.invalid/42";

describe("Homework 3 - Sentry Observability", () => {
  it.each([undefined, "", "   "])(
    "works without a configured DSN: %s",
    value => {
      const options = initializeObservability(
        value,
        "development"
      );

      expect(options).toBeUndefined();

      expect(sentry.init)
        .not.toHaveBeenCalled();

      expect(sentry.browserTracingIntegration)
        .not.toHaveBeenCalled();

      expect(sentry.reactErrorHandler)
        .not.toHaveBeenCalled();
    }
  );

  it("initializes browser tracing from configuration", () => {
    initializeObservability(
      ` ${dsn} `,
      "development"
    );

    expect(sentry.init)
      .toHaveBeenCalledTimes(1);

    expect(sentry.browserTracingIntegration)
      .toHaveBeenCalledTimes(1);

    expect(sentry.init).toHaveBeenCalledWith(
      expect.objectContaining({
        dsn,
        environment: "development",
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
        integrations: [
          {
            name: "BrowserTracing"
          }
        ]
      })
    );
  });

  it("configures React 19 runtime error handlers", () => {
    const options = initializeObservability(
      dsn,
      "production"
    );

    expect(sentry.reactErrorHandler)
      .toHaveBeenCalledTimes(3);

    expect(options).toEqual({
      onUncaughtError: expect.any(Function),
      onCaughtError: expect.any(Function),
      onRecoverableError: expect.any(Function)
    });
  });

  it("removes unnecessary personal and request data", () => {
    initializeObservability(
      dsn,
      "production"
    );

    const config =
      sentry.init.mock.calls[0]?.[0];

    expect(config).toBeDefined();

    const exception = {
      values: [
        {
          type: "Error",
          value: "Synthetic test error"
        }
      ]
    };

    const result = config.beforeSend({
      user: {
        email: "synthetic@example.invalid"
      },
      request: {
        headers: {
          Authorization: "synthetic-token"
        }
      },
      extra: {
        privateValue: "synthetic-value"
      },
      exception
    }, {});

    expect(result.user).toBeUndefined();
    expect(result.request).toBeUndefined();
    expect(result.extra).toBeUndefined();
    expect(result.exception).toEqual(exception);
  });
});

