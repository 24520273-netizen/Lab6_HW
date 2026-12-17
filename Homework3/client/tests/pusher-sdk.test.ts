import { describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  construct: vi.fn(),
  subscribe: vi.fn(),
  bind: vi.fn(),
  unbind: vi.fn(),
  unsubscribe: vi.fn(),
  disconnect: vi.fn()
}));

vi.mock("pusher-js", () => ({
  default: class {
    constructor(key: string, options: unknown) {
      mocks.construct(key, options);
    }

    subscribe(channel: string) {
      mocks.subscribe(channel);

      return {
        bind: mocks.bind,
        unbind: mocks.unbind
      };
    }

    unsubscribe(channel: string) {
      mocks.unsubscribe(channel);
    }

    disconnect() {
      mocks.disconnect();
    }
  }
}));

import {
  createDashboardSubscriber
} from "../src/realtime";

describe("Pusher dashboard subscriber", () => {
  it("handles missing Pusher key", () => {
    expect(
      createDashboardSubscriber(undefined, "ap1")
    ).toBeUndefined();
  });

  it("handles missing Pusher cluster", () => {
    expect(
      createDashboardSubscriber("demo-key", undefined)
    ).toBeUndefined();
  });

  it("subscribes and cleans up the correct channel and event", () => {
    const subscribe = createDashboardSubscriber(
      "demo-key",
      "ap1"
    );

    if (!subscribe) {
      throw new Error("Missing subscriber");
    }

    const handler = vi.fn();
    const cleanup = subscribe(handler);

    expect(mocks.construct).toHaveBeenCalledWith(
      "demo-key",
      {
        cluster: "ap1",
        forceTLS: true
      }
    );

    expect(mocks.subscribe)
      .toHaveBeenCalledWith("man-dan-fc");

    expect(mocks.bind)
      .toHaveBeenCalledWith("dashboard-event", handler);

    cleanup();

    expect(mocks.unbind)
      .toHaveBeenCalledWith("dashboard-event", handler);

    expect(mocks.unsubscribe)
      .toHaveBeenCalledWith("man-dan-fc");

    expect(mocks.disconnect)
      .toHaveBeenCalledTimes(1);
  });
});
