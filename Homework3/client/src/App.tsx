import { useEffect, useReducer } from "react";

import { DashboardMetrics } from "./components/DashboardMetrics";
import { MatchHistory } from "./components/MatchHistory";
import { FanReactions } from "./components/FanReactions";

import { applyDashboardEvent } from "./state/dashboard";
import { initialDashboard } from "./state/fixtures";
import type { SubscribeToDashboard } from "./realtime";

export default function App({
  subscribe
}: {
  subscribe?: SubscribeToDashboard;
} = {}) {
  const [state, dispatch] = useReducer(
    applyDashboardEvent,
    initialDashboard
  );

  useEffect(() => {
    if (!subscribe) {
      return;
    }

    let active = true;

    const unsubscribe = subscribe(data => {
      if (active) {
        dispatch(data);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [subscribe]);

  return (
    <main className="dashboard">
      <header className="dashboard-header">
        <span className="eyebrow">
          MATCHDAY MONITOR
        </span>

        <h1>Man Dan FC Streak Tracker</h1>

        <p>Demo data - simulated football results</p>

        <p className="status">
          {subscribe
            ? "Realtime subscription enabled"
            : "Demo mode - Pusher not configured"}
        </p>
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
