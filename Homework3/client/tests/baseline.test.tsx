// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import App from "../src/App";

afterEach(cleanup);

describe("React baseline", () => {
  it("renders the dashboard heading", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Man Dan FC Streak Tracker"
      })
    ).toBeInTheDocument();
  });

  it("identifies the data as simulated", () => {
    render(<App />);

    expect(
      screen.getByText("Demo data - simulated football results")
    ).toBeInTheDocument();
  });
});
