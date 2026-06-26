/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Sparkles, Loader2, Gauge, HelpCircle, RefreshCcw, TrendingUp, TrendingDown, ArrowDown, ShieldAlert, AlertTriangle, Zap } from "lucide-react";
import { Task, WhatIfSimulationResult } from "../types";

/**
 * Properties accepted by the WhatIfSimulator component.
 */
interface WhatIfSimulatorProps {
  /** Array of available deadlines */
  tasks: Task[];
  /** Outer controlled selected task ID, if any */
  selectedTaskId?: string;
  /** Outer callback for task selection modification sync */
  onSelectTaskId?: (id: string) => void;
}

/**
 * WhatIfSimulator Component
 * Employs sandbox parameters and high-precision modeling to calculate risk shifts,
 * timeline modifications, and buffer impacts of various procrastination scenarios.
 * 
 * @param props Component parameters matching the WhatIfSimulatorProps interface.
 */
export default function WhatIfSimulator({ 
  tasks,
  selectedTaskId: propSelectedTaskId,
  onSelectTaskId: propOnSelectTaskId,
}: WhatIfSimulatorProps) {
  const [localSelectedTaskId, setLocalSelectedTaskId] = useState("");
  const [customAction, setCustomAction] = useState("Postpone work by 24 hours to study for another midterm");
  const [simulating, setSimulating] = useState(false);
  const [result, setResult] = useState<WhatIfSimulationResult | null>(null);

  const selectedTaskId = propSelectedTaskId !== undefined 
    ? (propSelectedTaskId || (tasks[0]?.id || "")) 
    : (localSelectedTaskId || (tasks[0]?.id || ""));

  /**
   * Modifies the active selected task identifier locally or globally.
   * @param id Target unique task identifier.
   */
  const setSelectedTaskId = (id: string) => {
    if (propOnSelectTaskId) {
      propOnSelectTaskId(id);
    } else {
      setLocalSelectedTaskId(id);
    }
  };

  const selectedTask = useMemo(() => {
    return tasks.find((t) => t.id === selectedTaskId) || tasks[0];
  }, [tasks, selectedTaskId]);

  const presets = [
    "Postpone work by 24 hours to study for another midterm",
    "Skip starting until 10:00 PM tonight",
    "Wake up 1 hour early tomorrow and execute high-focus block",
    "Skip doing prep work entirely and try to finish on Friday morning",
  ];

  /**
   * Dispatches simulation text parameters to the backend to model impact on task risks.
   * @param actionText The specific hypothetical delay scenario text.
   */
  const runSimulation = async (actionText = customAction) => {
    if (!selectedTask) return;
    setSimulating(true);
    try {
      const response = await fetch("/api/simulate-what-if", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: selectedTask, action: actionText }),
      });
      if (response.ok) {
        const data = await response.json();
        setResult(data);
      }
    } catch (err) {
      console.error("Simulation failed", err);
    } finally {
      setSimulating(false);
    }
  };

  const getRiskLabelColor = (score: number) => {
    if (score > 70) return "text-red-500 bg-red-500/10 border-red-500/20";
    if (score > 40) return "text-amber-500 bg-amber-500/10 border-amber-500/20";
    return "text-emerald-500 bg-emerald-500/10 border-emerald-500/20";
  };

  return (
    <section
      id="what-if-simulation-sandbox"
      className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-2xl"
      aria-labelledby="what-if-heading"
    >
      <div className="border-b border-neutral-800 pb-3 mb-4">
        <h2 id="what-if-heading" className="text-sm font-mono font-bold text-neutral-100 flex items-center gap-2">
          <Gauge size={16} className="text-amber-500" aria-hidden="true" />
          <span>WHAT-IF SYSTEM SIMULATION</span>
        </h2>
        <p className="text-xs text-neutral-400 mt-0.5">
          Model future timing risks, trace negative cascades, and visualize total deadline shockwaves.
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-neutral-950 border border-neutral-850 rounded-lg p-6 text-center select-none">
          <p className="text-xs text-neutral-400">Please seed or create a task first to test the risk model.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Controls column */}
          <div className="lg:col-span-12 xl:col-span-5 space-y-4">
            <div>
              <label htmlFor="simulate-task" className="block text-[10px] text-neutral-450 font-bold uppercase tracking-wider mb-1.5 font-mono">
                1. Select Target Deadline
              </label>
              <select
                id="simulate-task"
                value={selectedTaskId}
                onChange={(e) => {
                  setSelectedTaskId(e.target.value);
                  setResult(null);
                }}
                className="w-full bg-neutral-950 border border-neutral-800 text-xs text-neutral-200 rounded-lg p-3 font-sans focus:outline-none focus:ring-1 focus:ring-amber-500"
              >
                <option value="" disabled>-- Select a task to simulate --</option>
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} (Risk: {t.riskScore || 50}%)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="custom-action" className="block text-[10px] text-neutral-450 font-bold uppercase tracking-wider mb-1.5 font-mono">
                2. Formulate Simulation Hypothesis
              </label>
              <textarea
                id="custom-action"
                rows={3}
                placeholder="e.g., What if I push this task until the weekend?"
                value={customAction}
                onChange={(e) => setCustomAction(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 text-xs text-neutral-100 rounded-lg p-3 font-sans focus:outline-none focus:ring-1 focus:ring-amber-500 placeholder-neutral-450 resize-none"
              />
            </div>

            {/* Presets */}
            <div>
              <span className="block text-[10px] text-neutral-500 font-bold uppercase tracking-wider mb-1.5 font-mono">
                Or pick a preset hypothesis:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {presets.map((preset, i) => (
                  <button
                    key={i}
                    id={`preset-btn-${i}`}
                    type="button"
                    onClick={() => {
                      setCustomAction(preset);
                      runSimulation(preset);
                    }}
                    className="text-left bg-neutral-950/45 border border-neutral-850 hover:border-neutral-700 p-2.5 rounded-lg text-xs text-neutral-350 hover:text-neutral-100 transition-all cursor-pointer leading-normal"
                  >
                    "{preset}"
                  </button>
                ))}
              </div>
            </div>

            <button
              id="btn-run-simulation"
              type="button"
              disabled={simulating || !selectedTask}
              onClick={() => runSimulation()}
              className="w-full flex items-center justify-center gap-1.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:from-neutral-850 disabled:to-neutral-850 disabled:text-neutral-650 text-neutral-950 font-sans text-xs font-bold py-3 rounded-lg border border-amber-500/20 shadow-md cursor-pointer transition-all uppercase tracking-wider"
            >
              {simulating ? (
                <>
                  <Loader2 size={13} className="animate-spin" />
                  <span>Computing Chaos Index...</span>
                </>
              ) : (
                <>
                  <Sparkles size={13} />
                  <span>Execute Smart Simulation</span>
                </>
              )}
            </button>
          </div>

          {/* Results column */}
          <div className="lg:col-span-12 xl:col-span-7 flex flex-col justify-start">
            {result ? (
              <div id="simulation-output-card" className="bg-neutral-950 border border-neutral-850 rounded-xl p-5 space-y-5 animate-fadeIn">
                <div className="flex items-center justify-between border-b border-neutral-900 pb-3 select-none">
                  <span className="text-[10px] uppercase tracking-widest font-bold text-neutral-450 font-mono">
                    Simulation Diagnostics & Metrics
                  </span>
                  <button
                    id="btn-reset-simulation"
                    onClick={() => setResult(null)}
                    className="text-[10px] text-neutral-500 hover:text-neutral-300 flex items-center gap-1 uppercase font-bold cursor-pointer font-sans"
                  >
                    <RefreshCcw size={10} />
                    <span>Reset</span>
                  </button>
                </div>

                {/* Score differences indicator */}
                <div className="flex items-center gap-5 bg-neutral-900/40 p-4 rounded-xl border border-neutral-850 select-none">
                  {/* Before */}
                  <div className="text-center flex-1">
                    <span className="text-[9px] text-neutral-450 uppercase font-bold font-mono">Current Risk</span>
                    <p className="text-xl font-mono font-bold text-neutral-450 mt-0.5">
                      {selectedTask.riskScore || 50}%
                    </p>
                  </div>

                  {/* Icon indicator */}
                  <div className="flex flex-col items-center shrink-0">
                    {result.deltaChance >= 0 ? (
                      <TrendingUp size={20} className="text-red-500 animate-bounce" />
                    ) : (
                      <TrendingDown size={20} className="text-emerald-500" />
                    )}
                    <span className={`text-[11px] font-mono font-black mt-1 ${result.deltaChance >= 0 ? "text-red-400" : "text-emerald-400"}`}>
                      {result.deltaChance >= 0 ? "+" : ""}
                      {result.deltaChance}% Risk Impact
                    </span>
                  </div>

                  {/* Simulated After */}
                  <div className="text-center flex-1">
                    <span className="text-[9px] text-neutral-450 uppercase font-bold font-mono">Simulated Risk</span>
                    <p className={`text-xl font-mono font-bold px-2.5 py-0.5 rounded border inline-block ${getRiskLabelColor(result.simulatedRiskScore)} mt-0.5`}>
                      {result.simulatedRiskScore}%
                    </p>
                  </div>
                </div>

                {/* Explanation text */}
                <div className="bg-neutral-900/25 border border-neutral-900 p-3.5 rounded-lg space-y-1">
                  <span className="text-[10px] font-bold text-neutral-350 uppercase tracking-wider block font-mono">
                    Consequence Explanation
                  </span>
                  <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                    {result.explanation}
                  </p>
                </div>

                {/* 7. DEADLINE SHOCKWAVE VISUALIZATION GRAPH */}
                {result.shockwavePipeline && result.shockwavePipeline.length > 0 && (
                  <div className="space-y-3 pt-3 border-t border-neutral-900">
                    <div className="flex items-center gap-2">
                      <Zap size={13} className="text-orange-400" />
                      <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-widest font-mono">
                        Deadline Shockwave Propagation (Consquence Chain)
                      </span>
                    </div>

                    {/* Highly polished visual consequence node pipeline with vertical connecting track line */}
                    <div className="relative pl-6 space-y-4">
                      {/* Left timeline vertical tracking line */}
                      <div className="absolute left-[9px] top-2 bottom-2 w-[1.5px] bg-gradient-to-b from-amber-600 via-amber-500/40 to-red-650" />

                      {result.shockwavePipeline.map((node, i) => (
                        <div key={i} className="relative flex items-start gap-3 bg-neutral-900/60 hover:bg-neutral-900 border border-neutral-900 rounded-lg p-3 transition-colors">
                          
                          {/* Circle dot placed on the left vertical line */}
                          <div className={`absolute -left-[21px] top-1/2 -translate-y-1/2 w-2.5 h-2.5 rounded-full border-2 ${node.level === 'critical' ? 'bg-red-500 border-red-950 animate-ping' : node.level === 'warning' ? 'bg-amber-500 border-amber-950' : 'bg-neutral-600 border-neutral-950'}`} />
                          
                          <div className="shrink-0 mt-0.5">
                            {node.level === "critical" ? (
                              <ShieldAlert size={14} className="text-red-505 font-bold" />
                            ) : (
                              <AlertTriangle size={14} className="text-amber-405" />
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 flex-1 select-none">
                            <div className="sm:col-span-5">
                              <span className="text-[9px] text-neutral-500 font-mono block uppercase font-bold tracking-wider">Trigger Cause</span>
                              <span className="text-xs text-neutral-300 font-medium font-mono">{node.cause}</span>
                            </div>
                            
                            <div className="hidden sm:flex sm:col-span-1 items-center justify-center">
                              <ArrowDown size={12} className="text-neutral-600 -rotate-90 shrink-0" />
                            </div>

                            <div className="sm:col-span-6">
                              <span className="text-[9px] text-neutral-500 font-mono block uppercase font-bold tracking-wider">Cascade Compromise</span>
                              <span className={`text-xs ${node.level === 'critical' ? 'text-red-400' : 'text-amber-400'} font-sans`}>{node.impact}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Recovery Action Steps */}
                {result.alternativeSchedule && result.alternativeSchedule.length > 0 && (
                  <div className="space-y-2 pt-3 border-t border-neutral-900">
                    <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block font-mono">
                      Adaptive Recovery Buffer Guide
                    </span>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {result.alternativeSchedule.map((act, i) => (
                        <div key={i} className="flex items-start gap-2.5 bg-neutral-900/60 border border-neutral-850 p-3 rounded-lg text-xs hover:border-amber-500/10 transition-colors">
                          <span className="text-amber-500 font-mono text-xs select-none">#{i + 1}</span>
                          <div>
                            <span className="block text-[10px] font-black text-neutral-450 font-mono uppercase tracking-wider">
                              Recommended Window: {act.time}
                            </span>
                            <span className="text-neutral-250 font-sans leading-relaxed">
                              {act.action}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div id="simulation-waiting-state" className="text-center py-12 px-5 bg-neutral-950/40 border border-neutral-850/55 rounded-xl border-dashed select-none">
                <HelpCircle size={32} className="text-neutral-700 mx-auto mb-3" />
                <h4 className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-wider mb-1">
                  Ready for Input Modelling
                </h4>
                <p className="text-[11px] text-neutral-550 max-w-xs mx-auto leading-relaxed font-sans">
                  Select key goals, adjust potential delay scopes, and execute of-risk simulation to chart consequence cascades.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
