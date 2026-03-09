"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { MetricToggle } from "@/components/metric-toggle";
import { getStoredSessions } from "@/lib/session";
import { ExplorationMode, SessionRecord } from "@/lib/types";

type MetricKey = "success" | "time" | "clicks";

function mean(values: number[]) {
  if (values.length === 0) {
    return 0;
  }
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function summarizeMode(sessions: SessionRecord[], mode: ExplorationMode) {
  const modeSessions = sessions.filter((session) => session.mode === mode);
  const successfulSessions = modeSessions.filter((session) => session.foundTopic);

  return {
    totalSessions: modeSessions.length,
    successRate:
      modeSessions.length === 0
        ? 0
        : (successfulSessions.length / modeSessions.length) * 100,
    avgTimeToSuccess: mean(successfulSessions.map((session) => session.durationSeconds)),
    avgClicks: mean(modeSessions.map((session) => session.paperClicks)),
  };
}

export default function ResultsPage() {
  const [metric, setMetric] = useState<MetricKey>("success");
  const [mounted, setMounted] = useState(false);
  const sessions = getStoredSessions();

  useEffect(() => {
    setMounted(true);
  }, []);

  const raw = useMemo(() => summarizeMode(sessions, "raw"), [sessions]);
  const guided = useMemo(() => summarizeMode(sessions, "guided"), [sessions]);

  const chartConfig = useMemo(() => {
    if (metric === "success") {
      return {
        yAxisLabel: "Success rate (%)",
        values: [
          { mode: "Raw", value: Number(raw.successRate.toFixed(2)) },
          { mode: "Guided", value: Number(guided.successRate.toFixed(2)) },
        ],
      };
    }

    if (metric === "time") {
      return {
        yAxisLabel: "Average time to success (seconds)",
        values: [
          { mode: "Raw", value: Number(raw.avgTimeToSuccess.toFixed(2)) },
          { mode: "Guided", value: Number(guided.avgTimeToSuccess.toFixed(2)) },
        ],
      };
    }

    return {
      yAxisLabel: "Average paper clicks (count)",
      values: [
        { mode: "Raw", value: Number(raw.avgClicks.toFixed(2)) },
        { mode: "Guided", value: Number(guided.avgClicks.toFixed(2)) },
      ],
    };
  }, [guided, metric, raw]);

  const successRateDiff = guided.successRate - raw.successRate;

  return (
    <main className="space-y-6">
      <h2 className="text-lg font-semibold text-accent">Results Dashboard</h2>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded border border-black/10 p-4 dark:border-white/20">
          <h3 className="font-medium">Raw Mode</h3>
          <p className="text-sm">Sessions: {raw.totalSessions}</p>
          <p className="text-sm">Success rate: {raw.successRate.toFixed(1)}%</p>
          <p className="text-sm">Avg time to success: {raw.avgTimeToSuccess.toFixed(1)} s</p>
          <p className="text-sm">Avg clicks: {raw.avgClicks.toFixed(1)}</p>
        </div>
        <div className="rounded border border-black/10 p-4 dark:border-white/20">
          <h3 className="font-medium">Guided Mode</h3>
          <p className="text-sm">Sessions: {guided.totalSessions}</p>
          <p className="text-sm">Success rate: {guided.successRate.toFixed(1)}%</p>
          <p className="text-sm">
            Avg time to success: {guided.avgTimeToSuccess.toFixed(1)} s
          </p>
          <p className="text-sm">Avg clicks: {guided.avgClicks.toFixed(1)}</p>
        </div>
      </div>

      <div className="rounded border border-black/10 p-4 text-sm dark:border-white/20">
        <p className="font-medium">Success Rate Annotation</p>
        <p>
          {successRateDiff >= 0
            ? `Guided mode is higher by ${successRateDiff.toFixed(1)} percentage points.`
            : `Raw mode is higher by ${Math.abs(successRateDiff).toFixed(1)} percentage points.`}
        </p>
      </div>

      <div className="flex gap-2">
        <MetricToggle
          value="success"
          currentValue={metric}
          label="Success Rate"
          onSelect={setMetric}
        />
        <MetricToggle
          value="time"
          currentValue={metric}
          label="Time"
          onSelect={setMetric}
        />
        <MetricToggle
          value="clicks"
          currentValue={metric}
          label="Clicks"
          onSelect={setMetric}
        />
      </div>

      <div className="h-80 w-full rounded border border-black/10 p-2 text-accent dark:border-white/20">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartConfig.values}
              margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis
                dataKey="mode"
                label={{ value: "Mode", position: "insideBottom", offset: -10 }}
              />
              <YAxis
                label={{
                  value: chartConfig.yAxisLabel,
                  angle: -90,
                  position: "insideLeft",
                }}
              />
              <Tooltip />
              <Bar dataKey="value" fill="currentColor" />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </main>
  );
}