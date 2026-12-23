import { test, expect } from "@playwright/test";
import type { Page, WebSocketRoute } from "@playwright/test";

async function connectMockPusher(page: Page) {
  let activeSocket: WebSocketRoute | undefined;

  const externalRequests: string[] = [];
  const errors: string[] = [];

  page.on("pageerror", error => {
    errors.push(error.message);
  });

  page.on("console", message => {
    if (["warning", "error"].includes(message.type())) {
      errors.push(message.text());
    }
  });

  await page.route("**/*", async route => {
    const url = new URL(route.request().url());

    if (url.hostname === "127.0.0.1") {
      await route.continue();
    } else {
      externalRequests.push(url.hostname);
      await route.abort();
    }
  });

  await page.routeWebSocket(
    /^wss:\/\/ws-mt1\.pusher\.com\/app\/e2e-public-key(?:\?|$)/,
    socket => {
      socket.onMessage(raw => {
        const message = JSON.parse(
          typeof raw === "string"
            ? raw
            : raw.toString("utf8")
        ) as {
          event?: string;
          data?: {
            channel?: string;
          };
        };

        if (
          message.event === "pusher:subscribe" &&
          message.data?.channel === "man-dan-fc"
        ) {
          activeSocket = socket;

          socket.send(JSON.stringify({
            event: "pusher_internal:subscription_succeeded",
            channel: "man-dan-fc",
            data: "{}"
          }));
        }

        if (message.event === "pusher:ping") {
          socket.send(JSON.stringify({
            event: "pusher:pong",
            data: {}
          }));
        }
      });

      socket.onClose(() => {
        if (activeSocket === socket) {
          activeSocket = undefined;
        }
      });

      socket.send(JSON.stringify({
        event: "pusher:connection_established",

        data: JSON.stringify({
          socket_id: "123.456",
          activity_timeout: 120
        })
      }));
    }
  );

  await page.goto("/");

  await expect(
    page.getByText("Realtime subscription enabled")
  ).toBeVisible();

  await expect.poll(
    () => Boolean(activeSocket)
  ).toBe(true);

  return {
    emit(data: unknown) {
      if (!activeSocket) {
        throw new Error("Mock Pusher subscription missing");
      }

      activeSocket.send(JSON.stringify({
        event: "dashboard-event",
        channel: "man-dan-fc",
        data: JSON.stringify(data)
      }));
    },

    verify() {
      expect(externalRequests).toEqual([]);
      expect(errors).toEqual([]);
    }
  };
}

test("realtime match events update the losing streak without reload", async ({ page }) => {
  const realtime = await connectMockPusher(page);

  const streak = page.getByRole("region", {
    name: "Losing streak"
  });

  await expect(
    streak.getByText("3", { exact: true })
  ).toBeVisible();

  realtime.emit({
    eventId: "match-event-5",
    type: "match.updated",

    payload: {
      id: "m5",
      playedAt: "2026-12-05T12:00:00Z",
      status: "completed",
      result: "loss"
    }
  });

  await expect(
    streak.getByText("4", { exact: true })
  ).toBeVisible();

  realtime.emit({
    eventId: "match-event-5",
    type: "match.updated",

    payload: {
      id: "duplicate-match",
      playedAt: "2026-12-06T12:00:00Z",
      status: "completed",
      result: "loss"
    }
  });

  realtime.emit({
    eventId: "match-event-6",
    type: "match.updated",

    payload: {
      id: "m6",
      playedAt: "2026-12-07T12:00:00Z",
      status: "completed",
      result: "win"
    }
  });

  await expect(
    streak.getByText("0", { exact: true })
  ).toBeVisible();

  await expect(
    page.getByText("DUPLICATE-MATCH", { exact: true })
  ).toHaveCount(0);

  await expect(
    page.getByText("M6", { exact: true })
  ).toBeVisible();

  realtime.verify();
});

test("realtime standings and reactions reject duplicate or malformed events", async ({ page }) => {
  const realtime = await connectMockPusher(page);

  const standings = page.getByRole("region", {
    name: "Standings"
  });

  realtime.emit({
    eventId: "standings-update-1",
    type: "standings.updated",

    payload: {
      currentPosition: 18,
      previousPosition: 19,
      totalTeams: 20
    }
  });

  await expect(
    standings.getByText("18 / 20", { exact: true })
  ).toBeVisible();

  await expect(
    standings.getByText("Second from bottom", { exact: true })
  ).toHaveCount(0);

  realtime.emit({
    eventId: "invalid-standings",
    type: "standings.updated",

    payload: {
      currentPosition: 0,
      previousPosition: 19,
      totalTeams: 20
    }
  });

  const reaction = {
    eventId: "reaction-e2e-1",
    type: "reaction.created",

    payload: {
      id: "reaction-e2e",
      matchId: "m4",
      author: "E2E Demo Fan",
      message: "Realtime evidence test",
      createdAt: "2026-12-07T15:00:00Z"
    }
  };

  realtime.emit(reaction);

  await expect(
    page.getByText("Realtime evidence test", {
      exact: true
    })
  ).toBeVisible();

  realtime.emit(reaction);

  realtime.emit({
    ...reaction,
    eventId: "reaction-e2e-2"
  });

  realtime.emit({
    eventId: "reaction-checkpoint",
    type: "reaction.created",

    payload: {
      id: "reaction-checkpoint",
      matchId: "m4",
      author: "Demo Fan",
      message: "Realtime checkpoint received",
      createdAt: "2026-12-07T16:00:00Z"
    }
  });

  await expect(
    page.getByText("Realtime checkpoint received")
  ).toBeVisible();

  await expect(
    page.getByText("Realtime evidence test", {
      exact: true
    })
  ).toHaveCount(1);

  await expect(
    standings.getByText("18 / 20", { exact: true })
  ).toBeVisible();

  realtime.verify();
});

