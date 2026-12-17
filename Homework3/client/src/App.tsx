import { useReducer } from "react";

import { DashboardMetrics } from "./components/DashboardMetrics";
import { MatchHistory } from "./components/MatchHistory";
import { FanReactions } from "./components/FanReactions";

import { applyDashboardEvent } from "./state/dashboard";
import { initialDashboard } from "./state/fixtures";

export default function App() {
  const [state] = useReducer(
    applyDashboardEvent,
    initialDashboard
  );

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <span className="eyebrow">
          MATCHDAY MONITOR
        </span>

        <h1>Man Dan FC Streak Tracker</h1>

        <p>Demo data - simulated football results</p>
      </header>

      <DashboardMetrics state={state} />

      <div className="content-grid">
        <MatchHistory matches={state.matches} />
        <FanReactions reactions={state.reactions} />
      </div>

      <footer>
        <p>Man Dan FC | Lab 6 Homework 3</p>
      </footer>
    </main>
  );
}
