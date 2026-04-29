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
      <section className="glass-panel p-5 fade-up-delay-2">
        <h2 className="section-title">Results Dashboard</h2>
        <p className="section-subtitle mt-2">
          Compare session outcomes between self-directed and guided discovery.
        </p>
      </section>

      <section className="grid gap-3 sm:grid-cols-2 fade-up-delay-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Raw Mode</h3>
          <p className="text-sm text-slate-700">Sessions: {raw.totalSessions}</p>
          <p className="text-sm text-slate-700">Success rate: {raw.successRate.toFixed(1)}%</p>
          <p className="text-sm text-slate-700">
            Avg time to success: {raw.avgTimeToSuccess.toFixed(1)} s
          </p>
          <p className="text-sm text-slate-700">Avg clicks: {raw.avgClicks.toFixed(1)}</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-lg font-semibold text-slate-900">Guided Mode</h3>
          <p className="text-sm text-slate-700">Sessions: {guided.totalSessions}</p>
          <p className="text-sm text-slate-700">Success rate: {guided.successRate.toFixed(1)}%</p>
          <p className="text-sm text-slate-700">
            Avg time to success: {guided.avgTimeToSuccess.toFixed(1)} s
          </p>
          <p className="text-sm text-slate-700">Avg clicks: {guided.avgClicks.toFixed(1)}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-cyan-100 bg-cyan-50/70 p-4 text-sm text-slate-700 fade-up-delay-3">
        <p className="font-semibold text-slate-900">Success Rate Annotation</p>
        <p className="mt-1">
          {successRateDiff >= 0
            ? `Guided mode is higher by ${successRateDiff.toFixed(1)} percentage points.`
            : `Raw mode is higher by ${Math.abs(successRateDiff).toFixed(1)} percentage points.`}
        </p>
      </section>

      <div className="flex flex-wrap gap-2 fade-up-delay-3">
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

      <div className="h-80 w-full rounded-2xl border border-slate-200 bg-white p-3 text-accent shadow-sm fade-up-delay-3">
        {mounted && (
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartConfig.values}
              margin={{ top: 20, right: 20, left: 20, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#cbd5e1" />
              <XAxis
                dataKey="mode"
                tick={{ fill: "#334155" }}
                label={{ value: "Mode", position: "insideBottom", offset: -10 }}
              />
              <YAxis
                tick={{ fill: "#334155" }}
                label={{
                  value: chartConfig.yAxisLabel,
                  angle: -90,
                  position: "insideLeft",
                  fill: "#334155",
                }}
              />
              <Tooltip />
              <Bar dataKey="value" fill="#0e8f8b" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </main>
  );
}