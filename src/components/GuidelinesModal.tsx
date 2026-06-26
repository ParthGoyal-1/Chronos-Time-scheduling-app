/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  BookOpen,
  X,
  Info,
  Gauge,
  ListChecks,
  Sliders,
  Brain,
  RefreshCw
} from "lucide-react";

/**
 * Properties accepted by the GuidelinesModal component.
 */
interface GuidelinesModalProps {
  /** Controls modal display overlay visibility state */
  showGuidelines: boolean;
  /** Callback triggered to toggle visibility state of the modal */
  setShowGuidelines: (s: boolean) => void;
}

/**
 * GuidelinesModal Component
 * Renders a highly interactive, accessible documentation modal describing the
 * Chronos system concepts, telemetry metrics, and user guide tabs.
 * 
 * @param props Component parameters matching the GuidelinesModalProps interface.
 */
export default function GuidelinesModal({
  showGuidelines,
  setShowGuidelines
}: GuidelinesModalProps) {
  const [guideTab, setGuideTab] = useState("intro");

  if (!showGuidelines) return null;

  return (
    <div className="fixed inset-0 bg-neutral-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4 sm:p-6 select-text overflow-y-auto">
      <div 
        id="guidelines-modal-container"
        className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] md:max-h-[85vh] overflow-hidden flex flex-col animate-fadeIn"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-neutral-800 p-4 sm:p-5 shrink-0 bg-neutral-950/50">
          <div className="flex items-center gap-2">
            <BookOpen className="text-amber-500" size={18} />
            <h2 className="text-sm sm:text-base font-mono font-bold uppercase tracking-widest text-neutral-100">
              Chronos Intelligence Manual
            </h2>
          </div>
          <button
            onClick={() => setShowGuidelines(false)}
            className="p-1 rounded bg-neutral-900 border border-neutral-800 text-neutral-450 hover:text-neutral-100 transition-colors cursor-pointer"
            aria-label="Close manual"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Navigation Tabs */}
        <div className="flex border-b border-neutral-800/60 bg-neutral-955/40 px-2 sm:px-4 py-1.5 overflow-x-auto scrollbar-none shrink-0 gap-1 select-none">
          {[
            { id: "intro", label: "Overview", icon: Info },
            { id: "telemetry", label: "Telemetry", icon: Gauge },
            { id: "planner", label: "Planner", icon: ListChecks },
            { id: "sandbox", label: "Sandbox", icon: Sliders },
            { id: "recovery", label: "AI Negotiator", icon: Brain },
            { id: "sync", label: "Workspace Sync", icon: RefreshCw }
          ].map((tab) => {
            const Icon = tab.icon;
            const isSelected = guideTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setGuideTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-mono uppercase tracking-wider transition-all whitespace-nowrap cursor-pointer ${
                  isSelected 
                    ? "bg-amber-500/10 text-amber-500 font-bold border border-amber-500/20"
                    : "text-neutral-450 hover:text-neutral-200 hover:bg-neutral-900 border border-transparent"
                }`}
              >
                <Icon size={12} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Modal Content Area */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4 text-xs sm:text-sm text-neutral-300 font-sans leading-relaxed flex-1 custom-scrollbar">
          {guideTab === "intro" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="p-3 bg-neutral-950/60 border border-neutral-850 rounded-xl space-y-1.5">
                <span className="text-[10px] font-mono font-bold text-amber-500 tracking-wider uppercase block">THE CHRONOS CONCEPT</span>
                <p className="text-neutral-250">
                  Welcome to <strong className="text-amber-400 font-mono">CHRONOS CENTRAL INTELLIGENCE</strong>, a modern productivity manager designed around cognitive science and behavioral psychology. 
                </p>
                <p>
                  Traditional planners fail because humans suffer from <strong className="text-neutral-250 font-mono">Time Dilution Bias</strong>—an innate cognitive bias that causes us to consistently underestimate the duration of our tasks by up to <span className="text-amber-500 font-bold font-mono">2.5x</span> under fatigue or high stress. Chronos counters this bias using math-driven simulations, alert systems, and failure-risk algorithms.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-neutral-150 uppercase tracking-wider font-mono text-[11px]">Core Features Index</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-850">
                    <span className="font-bold text-neutral-200 block font-mono text-[10px] uppercase mb-1">⏱️ Telemetry & Active Duty</span>
                    <p className="text-neutral-400 text-[11px]">Live capacity audit showing total committed hours, active deadline warnings, and alert frequency test options.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-850">
                    <span className="font-bold text-neutral-200 block font-mono text-[10px] uppercase mb-1">🔍 Goal Decomposer</span>
                    <p className="text-neutral-400 text-[11px]">Breaks down giant, intimidating targets into smaller milestone subtasks to defeat the panic cycle.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-850">
                    <span className="font-bold text-neutral-200 block font-mono text-[10px] uppercase mb-1">🎛️ Sandbox Simulator</span>
                    <p className="text-neutral-400 text-[11px]">Adjusts real-time physical states like fatigue, distraction, sleep deficit, and confidence ranges to see the true risk threshold.</p>
                  </div>
                  <div className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-850">
                    <span className="font-bold text-neutral-200 block font-mono text-[10px] uppercase mb-1">🤝 AI Negotiator</span>
                    <p className="text-neutral-400 text-[11px]">When a deadline is doomed, the automated intelligence drafts a custom escalation mail or recovery proposal instantly.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {guideTab === "telemetry" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-neutral-100 font-mono uppercase tracking-wider">⏱️ Telemetry Dashboard</h3>
                <p className="text-neutral-400">
                  The core dashboard serves as your flight-deck for all commitments. This is where you monitor, audit, and log new deadlines.
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="flex gap-3 items-start">
                  <span className="text-amber-500 font-mono font-bold mt-0.5">01.</span>
                  <div>
                    <strong className="text-neutral-250 block">Run Timeline Telemetry</strong>
                    <span className="text-neutral-400 text-[11px]">Click the big glowing orange <strong className="text-amber-500 font-mono">"Run Timeline Telemetry"</strong> button (or hit <kbd className="bg-neutral-950 px-1 py-0.5 rounded border border-neutral-800 font-mono text-[9px] text-neutral-300">Ctrl+S</kbd>) to trigger a global system sweep. It checks all deadlines, simulates risk models, and updates status charts.</span>
                  </div>
                </div>

                <div className="flex gap-3 items-start">
                  <span className="text-amber-500 font-mono font-bold mt-0.5">02.</span>
                  <div>
                    <strong className="text-neutral-250 block">Weekly Capacity Meter</strong>
                    <span className="text-neutral-400 text-[11px]">Adjust your weekly available hours. If your cumulative task estimates exceed this limit, the capacity gauge will flash warning alerts to notify you of over-commitment risk.</span>
                  </div>
                </div>

                <div className="flex gap-3 items-start">
                  <span className="text-amber-500 font-mono font-bold mt-0.5">03.</span>
                  <div>
                    <strong className="text-neutral-250 block">Save New Deadline Target</strong>
                    <span className="text-neutral-400 text-[11px]">Log new deadlines with high/medium/low importance, targeted category (Academic, Professional, Personal), precise date/hour, and estimated hours.</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {guideTab === "planner" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-neutral-100 font-mono uppercase tracking-wider">🔍 Goal Decomposer & Planner</h3>
                <p className="text-neutral-400">
                  Big, monolithic tasks generate a dread response in the human brain, leading to procrastination. The goal decomposer helps you split large commitments into byte-sized milestones.
                </p>
              </div>

              <div className="space-y-3 p-3 bg-neutral-950/60 border border-neutral-850 rounded-xl">
                <h4 className="font-bold text-amber-500 font-mono uppercase tracking-wider text-[11px]">How to use the Planner:</h4>
                <ol className="list-decimal list-inside space-y-2 text-neutral-300">
                  <li>Select any task from the decomposer dropdown menu.</li>
                  <li>Review the automatically recommended action stages or type a new custom subtask.</li>
                  <li>Assign estimated completion time to each subtask.</li>
                  <li>Toggle subtasks completed as you work to track atomic progress metrics.</li>
                </ol>
              </div>
            </div>
          )}

          {guideTab === "sandbox" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-neutral-100 font-mono uppercase tracking-wider">🎛️ What-If Sandbox Simulator</h3>
                <p className="text-neutral-400">
                  Standard calendars assume you will always operate at peak physical performance, which is a recipe for failure. The Sandbox allows you to model real-world productivity factors.
                </p>
              </div>

              <div className="space-y-2">
                <h4 className="font-bold text-neutral-150 uppercase tracking-wider font-mono text-[11px]">Simulation Sliders</h4>
                <div className="space-y-2 text-neutral-400 text-[11px]">
                  <p><strong className="text-neutral-200 font-mono">🧠 Cognitive Fatigue Factor:</strong> Models mental exhaust. Higher fatigue levels amplify required task duration due to slower decision-making loop speeds.</p>
                  <p><strong className="text-neutral-200 font-mono">📱 Environmental Distraction:</strong> Models notifications, noisy workplaces, or constant interruptions. High distraction heavily penalizes focusing span.</p>
                  <p><strong className="text-neutral-200 font-mono">💤 Sleep Deficit Coefficient:</strong> Accounts for sleep deprivation, reducing logical coordination and increasing time estimation error margins.</p>
                  <p><strong className="text-neutral-200 font-mono">🎯 Simulation Confidence Level:</strong> The target statistical buffer you desire. Standard is 80%, while ultra-safe is 95%.</p>
                </div>
              </div>
            </div>
          )}

          {guideTab === "recovery" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-neutral-100 font-mono uppercase tracking-wider">🤝 AI Negotiator & Recovery Planner</h3>
                <p className="text-neutral-400">
                  When a strategic timeline audit foresees that you will likely miss a target, panic isn't the solution. Proactive negotiation is. This tab provides automated negotiation templates and recovery pacings.
                </p>
              </div>

              <div className="space-y-2 text-neutral-400">
                <p><strong className="text-neutral-200 font-mono">✉️ Automated Email Generator:</strong> Select a target at risk, specify the audience (e.g., Professor, Boss, Client), set your current progress percentage, and click <strong className="text-amber-500">"Generate Extension Email"</strong> to draft a perfectly polite, professional email detailing your proactive recovery steps.</p>
                <p><strong className="text-neutral-200 font-mono">📈 Proactive Recovery Pacing:</strong> Generates structured daily blocks to help you squeeze back into a safe schedule buffer before actual hard failure strikes.</p>
              </div>
            </div>
          )}

          {guideTab === "sync" && (
            <div className="space-y-4 animate-fadeIn">
              <div className="space-y-2">
                <h3 className="text-sm font-bold text-neutral-100 font-mono uppercase tracking-wider">🔄 Workspace Sync & Context Sensors</h3>
                <p className="text-neutral-400">
                  Remove manual estimation overhead. Integrate physical browser sensors, real APIs, and external platforms to automate focus constraints and timeline bounds.
                </p>
              </div>

              <div className="space-y-3 p-3 bg-neutral-950/60 border border-neutral-850 rounded-xl">
                <h4 className="font-bold text-amber-500 font-mono uppercase tracking-wider text-[11px]">Dynamic Integrations Overview:</h4>
                <div className="space-y-3 text-neutral-300 text-[11px] font-sans">
                  <p>
                    <strong className="text-neutral-200 font-mono">📅 Automated Calendar Deductions:</strong> 
                    Connect Google, Outlook, or iCloud calendars. Meeting blocks are calculated and automatically subtracted from your weekly available limits.
                  </p>
                  <p>
                    <strong className="text-neutral-200 font-mono">💻 Laptop Active/Idle Detection:</strong> 
                    Monitors active tab focus in real-time. Moving away or leaving the tab idle updates behavioral training loops.
                  </p>
                  <p>
                    <strong className="text-neutral-200 font-mono">🐙 GitHub Velocity Streams:</strong> 
                    Query any public repository on GitHub to load real commits and calculate live development velocity.
                  </p>
                  <p>
                    <strong className="text-neutral-200 font-mono">📍 Geolocation Bounds Tagger:</strong> 
                    Acquires standard HTML Geolocation coordinates to map and tag physical focus spaces (e.g., Campus Library).
                  </p>
                  <p>
                    <strong className="text-neutral-200 font-mono">💬 Slack DND Integrations:</strong> 
                    Pushes active deep work blocks, indicators, and custom statuses straight to Slack teams.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="border-t border-neutral-800 p-4 sm:p-5 flex items-center justify-between bg-neutral-955/50 shrink-0">
          <span className="text-[10px] text-neutral-500 font-mono uppercase tracking-wider">
            System Intelligence v1.2.4
          </span>
          <button
            onClick={() => setShowGuidelines(false)}
            className="px-5 py-2 rounded-lg bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 text-neutral-950 font-sans font-bold text-xs uppercase tracking-wider cursor-pointer shadow-md transition-all active:scale-[0.98]"
          >
            Acknowledge & Close
          </button>
        </div>
      </div>
    </div>
  );
}
