// @vitest-environment jsdom

import { afterEach, describe, expect, it } from "vitest";

import {
  cleanup,
  render,
  screen,
  within
} from "@testing-library/react";

import "@testing-library/jest-dom/vitest";
import App from "../src/App";

afterEach(cleanup);

describe("Man Dan FC Dashboard", () => {
  it("displays the calculated losing streak", () => {
    render(<App />);

    const section = screen.getByRole("region", {
      name: "Losing streak"
    });

    expect(
      within(section).getByText("3")
    ).toBeInTheDocument();
  });

  it("displays current league position and total teams", () => {
    render(<App />);

    const section = screen.getByRole("region", {
      name: "Standings"
    });

    expect(
      within(section).getByText("19 / 20")
    ).toBeInTheDocument();
  });

  it("displays previous position", () => {
    render(<App />);

    const section = screen.getByRole("region", {
      name: "Standings"
    });

    expect(
      within(section).getByText("17")
    ).toBeInTheDocument();
  });

  it("displays the standings delta", () => {
    render(<App />);

    const section = screen.getByRole("region", {
      name: "Standings"
    });

    expect(
      within(section).getByText("-2")
    ).toBeInTheDocument();
  });

  it("displays second-from-bottom status", () => {
    render(<App />);

    expect(
      screen.getByText("Second from bottom")
    ).toBeInTheDocument();
  });

  it("displays match history in chronological order", () => {
    render(<App />);

    const table = screen.getByRole("table", {
      name: "Match history"
    });

    const rows = within(table).getAllByRole("row");

    expect(rows).toHaveLength(5);

    expect(rows[1]).toHaveTextContent("Loss");
    expect(rows[2]).toHaveTextContent("Loss");
    expect(rows[3]).toHaveTextContent("Loss");
    expect(rows[4]).toHaveTextContent("Win");

    expect(rows[1]).toHaveTextContent("2026-12-04");
    expect(rows[4]).toHaveTextContent("2026-12-01");
  });

  it("displays post-match fan reaction stories", () => {
    render(<App />);

    const section = screen.getByRole("region", {
      name: "Fan reaction stories"
    });

    expect(
      within(section).getByText("Demo Fan")
    ).toBeInTheDocument();

    expect(
      within(section).getByText(
        "We need a better performance next match."
      )
    ).toBeInTheDocument();
  });
});
