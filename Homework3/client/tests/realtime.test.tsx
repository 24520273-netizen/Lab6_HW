// @vitest-environment jsdom

import { afterEach, describe, expect, it, vi } from "vitest";

import {
  act,
  cleanup,
  render,
  screen,
  within
} from "@testing-library/react";

import "@testing-library/jest-dom/vitest";
import App from "../src/App";

afterEach(cleanup);

function setup() {
  let handler: ((data: unknown) => void) | undefined;

  const unsubscribe = vi.fn();

  const subscribe = vi.fn(
    (callback: (data: unknown) => void) => {
      handler = callback;
      return unsubscribe;
    }
  );

  const view = render(<App subscribe={subscribe} />);

  function emit(data: unknown) {
    act(() => {
      if (!handler) {
        throw new Error("No active subscription");
      }

      handler(data);
    });
  }

  return {
    ...view,
    emit,
    subscribe,
    unsubscribe
  };
}

const matchEvent = {
  eventId: "event-match-5",
  type: "match.updated",
  payload: {
    id: "m5",
    playedAt: "2026-12-05T12:00:00Z",
    status: "completed",
    result: "loss"
  }
};

function streakRegion() {
  return within(screen.getByRole("region", {
    name: "Losing streak"
  }));
}

describe("Dashboard realtime integration", () => {
  it("updates losing streak without reloading", () => {
    const { emit } = setup();

    expect(streakRegion().getByText("3"))
      .toBeInTheDocument();

    emit(matchEvent);

    expect(streakRegion().getByText("4"))
      .toBeInTheDocument();
  });

  it.each(["win", "draw"])(
    "resets the losing streak after a %s",
    result => {
      const { emit } = setup();

      emit({
        ...matchEvent,
        payload: {
          ...matchEvent.payload,
          result
        }
      });

      expect(streakRegion().getByText("0"))
        .toBeInTheDocument();
    }
  );

  it("updates league position and relegation status", () => {
    const { emit } = setup();

    emit({
      eventId: "event-table-1",
      type: "standings.updated",
      payload: {
        currentPosition: 18,
        previousPosition: 19,
        totalTeams: 20
      }
    });

    const section = within(screen.getByRole("region", {
      name: "Standings"
    }));

    expect(section.getByText("18 / 20"))
      .toBeInTheDocument();

    expect(section.getByText("+1"))
      .toBeInTheDocument();

    expect(section.getByText("Not second from bottom"))
      .toBeInTheDocument();
  });

  it("updates fan reactions without duplicates", () => {
    const { emit } = setup();

    const event = {
      eventId: "event-reaction-2",
      type: "reaction.created",
      payload: {
        id: "reaction-2",
        matchId: "m4",
        author: "Demo Supporter",
        message: "We will support the team.",
        createdAt: "2026-12-04T15:00:00Z"
      }
    };

    emit(event);
    emit(event);

    expect(
      screen.getAllByText("We will support the team.")
    ).toHaveLength(1);
  });

  it("ignores malformed realtime events", () => {
    const { emit } = setup();

    emit({
      ...matchEvent,
      payload: {
        ...matchEvent.payload,
        result: "invalid"
      }
    });

    expect(streakRegion().getByText("3"))
      .toBeInTheDocument();
  });

  it("cleans up the subscription on unmount", () => {
    const view = setup();

    expect(view.subscribe)
      .toHaveBeenCalledTimes(1);

    view.unmount();

    expect(view.unsubscribe)
      .toHaveBeenCalledTimes(1);
  });
});
