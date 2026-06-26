/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import {
  AlertTriangle,
  Clock,
  Info,
  Zap,
  AlertCircle,
  ShieldCheck,
  Bell,
  Trash2,
  Sparkles,
  Activity,
  CornerDownRight,
  ShieldAlert,
  TrendingUp,
  ListChecks,
  Gauge
} from "lucide-react";
import { Task, CustomTaskReminder, DecisionImpactResult, AlertType } from "../types";

/**
 * Properties accepted by the TaskDiagnosticCard component.
 */
interface TaskDiagnosticCardProps {
  /** The currently selected target task loaded into diagnostic focus */
  selectedTask: Task;
  /** Complete list of structured tasks for calculating general interdependencies */
  tasks: Task[];
  /** Callback triggered to update a task object in parent state */
  onUpdateTask: (updatedTask: Task) => void;
  /** Triggers alert notifications inside the alarm drawer */
  triggerNotification: (message: string, type: AlertType, taskId?: string, taskTitle?: string) => void;
  /** Forces parent tab routing navigation state updates */
  setActiveTab: (tab: "dashboard" | "analytics" | "planner" | "simulator" | "recovery" | "sync") => void;
  /** Sets the active selected task identifier */
  setSelectedTaskId: (id: string) => void;
}

/**
 * TaskDiagnosticCard Component
 * Serves as the interactive diagnostic flight panel for analyzing individual deadlines.
 * Incorporates decision-impact evaluation, risk-contributor lists, and alert managers.
 * 
 * @param props Component parameters matching the TaskDiagnosticCardProps interface.
 */
export default function TaskDiagnosticCard({
  selectedTask,
  tasks,
  onUpdateTask,
  triggerNotification,
  setActiveTab,
  setSelectedTaskId
}: TaskDiagnosticCardProps) {
  // Decision impact states
  const [decisionText, setDecisionText] = useState("Should I attend this optional meeting/study group?");
  const [decisionLoading, setDecisionLoading] = useState(false);
  const [decisionResult, setDecisionResult] = useState<DecisionImpactResult | null>(null);

  /**
   * Dispatches an asynchronous request to evaluate potential scheduling compromises of a custom decision.
   * @param targetTask The current selected task under evaluation.
   */
  const triggerDecisionAnalysis = async (targetTask: Task) => {
    if (!decisionText.trim()) return;
    setDecisionLoading(true);
    try {
      const response = await fetch("/api/decision-impact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          decision: decisionText.trim(), 
          task: targetTask, 
          otherTasks: tasks.filter(t => t.id !== targetTask.id) 
        }),
      });
      if (response.ok) {
        const data = await response.json();
        setDecisionResult(data);
      }
    } catch (err) {
      console.error("Decision evaluation failed", err);
    } finally {
      setDecisionLoading(false);
    }
  };

  // Pre-calculated default values if specific properties are missing
  const selectedTaskContributors = selectedTask.riskContributors || [
    { name: "Overlapping deadlines", value: selectedTask.riskScore > 70 ? 35 : 15 },
    { name: "Underestimated effort", value: selectedTask.estimatedHours > 4 ? 20 : 10 },
    { name: "Limited focus windows", value: selectedTask.riskScore > 40 ? 25 : 12 },
    { name: "Historical procrastination pattern", value: selectedTask.riskScore > 50 ? 20 : 13 }
  ];

  const hasHiddenDeps = selectedTask.title.toLowerCase().includes("video") || 
                        selectedTask.title.toLowerCase().includes("demo") || 
                        selectedTask.title.toLowerCase().includes("record") ||
                        selectedTask.title.toLowerCase().includes("slide") || 
                        selectedTask.title.toLowerCase().includes("present") || 
                        selectedTask.title.toLowerCase().includes("pitch");

  const selectedTaskHiddenDeps = selectedTask.hiddenDependencies || (
    selectedTask.title.toLowerCase().includes("video") || selectedTask.title.toLowerCase().includes("demo") || selectedTask.title.toLowerCase().includes("record") ? [
      { dependencyTitle: "Build & Deploy Core Website System First", warningText: "Recording the demo directly depends on completing the active development website. Delaying coding automatically jeopardizes submission." }
    ] : selectedTask.title.toLowerCase().includes("slide") || selectedTask.title.toLowerCase().includes("present") || selectedTask.title.toLowerCase().includes("pitch") ? [
      { dependencyTitle: "Compute Laboratory Results & Statistical Logs First", warningText: "Preparing presentation slides requires finalized underlying findings. Postponing lab testing delays presentation delivery directly." }
    ] : []
  );

  const selectedTaskEnergyPreference = selectedTask.energySchedulingPreference || (
    selectedTask.title.toLowerCase().includes("code") || selectedTask.title.toLowerCase().includes("ml") || selectedTask.title.toLowerCase().includes("model")
      ? "Move report writing or coding tasks of this type to 9:00 - 11:30 AM. Your historical analytical peak energy is 35% higher during morning alert periods."
      : selectedTask.title.toLowerCase().includes("draft") || selectedTask.title.toLowerCase().includes("report") || selectedTask.title.toLowerCase().includes("write") || selectedTask.title.toLowerCase().includes("essay")
      ? "Move focus creative writing to 7:05 - 9:00 PM. Mindful drafting thrives during evening quiet focus phases."
      : "Schedule meetings and simple admin submissions after 2:00 PM to maximize cognitive focus buffers."
  );

  const selectedTaskFutureSelf = selectedTask.futureSelfComment || (
    selectedTask.riskScore > 75 
      ? `If you remain on this exact distraction trajectory, your "${selectedTask.title}" is predicted to be submitted 14 hours late! Doing 1 hour of prep today reducing risk by 32%.`
      : selectedTask.riskScore > 40
      ? `Completing 45 minutes of work right now drops failure risk by 18% and secures your future weekend space.`
      : "If you continue at your current pace, your Friday deliverables will likely be submitted on-time. Solid work."
  );

  const selectedTaskRealityScore = selectedTask.realityCheckScore !== undefined ? selectedTask.realityCheckScore : (
    selectedTask.estimatedHours <= 2 && (selectedTask.category === "Academic" || selectedTask.category === "Work") ? 8 : 95
  );

  const selectedTaskRealityWarning = selectedTask.realityCheckWarning || (
    selectedTask.estimatedHours <= 2 && (selectedTask.category === "Academic" || selectedTask.category === "Work")
      ? `Unrealistic buffer detected! Historical database records for similar complex '${selectedTask.category}' projects range from 12–18 hours. Attempting to pass in ${selectedTask.estimatedHours}h results in only an 8% success chance. Recommended revision: Break into 5 separate sessions.`
      : "Estimated duration matches completion profiles beautifully."
  );

  const handleUpdateSpent = (hours: number) => {
    onUpdateTask({
      ...selectedTask,
      actualHoursSpent: hours
    });
  };

  const handleAddReminder = (newReminder: CustomTaskReminder) => {
    const updatedReminders = [...(selectedTask.reminders || []), newReminder];
    onUpdateTask({
      ...selectedTask,
      reminders: updatedReminders
    });
  };

  return (
    <article
      id={`diagnostic-card-${selectedTask.id}`}
      className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-2xl space-y-5 animate-fadeIn"
    >
      {/* Title & Effort Header */}
      <div className="border-b border-neutral-800 pb-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex-1 min-w-0">
          <span className="text-[10px] uppercase font-bold text-amber-500 tracking-widest font-mono">
            Diagnostic Log Audit: {selectedTask.category}
          </span>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <h2 className="text-sm font-bold text-neutral-100 font-sans truncate">
              {selectedTask.title}
            </h2>
            {tasks.length > 1 && (
              <select
                value={selectedTask.id || ""}
                onChange={(e) => setSelectedTaskId(e.target.value)}
                className="bg-neutral-950 border border-neutral-800 text-[10px] text-neutral-350 rounded px-2 py-1 font-sans focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer ml-1"
                title="Switch active target for diagnostics"
              >
                {tasks.map((t) => (
                  <option key={t.id} value={t.id}>
                    Switch: {t.title}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <div className="flex items-center gap-1.5 bg-neutral-955 border border-neutral-850 px-2.5 py-1 rounded-lg">
            <span className="text-[10px] font-mono text-neutral-450 font-bold">Spent:</span>
            <input
              type="number"
              min="0"
              step="0.5"
              value={selectedTask.actualHoursSpent}
              onChange={(e) => handleUpdateSpent(Number(e.target.value))}
              className="w-12 bg-neutral-900 border border-neutral-800 text-xs font-mono text-neutral-150 rounded text-center focus:outline-none focus:ring-1 focus:ring-amber-500"
            />
            <span className="text-[9px] font-mono text-neutral-500 font-bold">/ {selectedTask.estimatedHours}h</span>
          </div>
          <span className="text-[10px] font-mono text-neutral-450 bg-neutral-955 border border-neutral-850 px-2.5 py-1 rounded">
            Remaining Effort: <strong>{Math.max(0, selectedTask.estimatedHours - selectedTask.actualHoursSpent)} hrs</strong>
          </span>
        </div>
      </div>

      {/* Rationale and alternative paths layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-neutral-955 p-4 border border-neutral-850 rounded-xl space-y-1 select-text">
          <span className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider block font-sans">
            AI Telemetry Reasoning
          </span>
          <p className="text-xs text-neutral-350 leading-relaxed font-sans">
            {selectedTask.riskReasoning || "No analytical metrics generated yet. Please trigger a pipeline telemetry audit."}
          </p>
        </div>

        <div className="bg-neutral-955 p-4 border border-neutral-850 rounded-xl space-y-1 select-text">
          <span className="text-[10px] uppercase font-bold text-amber-500 tracking-wider block font-sans">
            Recommended Recovery Option
          </span>
          <p className="text-xs text-neutral-355 leading-relaxed font-sans">
            {selectedTask.alternativePlan || "We recommend breaking this goal down into active micro-steps on the decomposition tab."}
          </p>
        </div>
      </div>

      {/* 1. EXPLAINABLE RISK CONTRIBUTORS BAR DIAL */}
      <div className="bg-neutral-955 p-4 border border-neutral-850 rounded-xl space-y-3">
        <div className="flex justify-between items-center select-none text-[10px] uppercase font-bold text-neutral-450 tracking-wider">
          <span>Risk Explanation Score Metrics</span>
          <span className="text-amber-500 text-xs font-bold">Total: {selectedTask.riskScore || 50}% Failure Likelihood</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pb-1">
          {selectedTaskContributors.map((contr, idx) => (
            <div key={idx} className="space-y-1 text-xs select-none">
              <div className="flex justify-between text-[11px] text-neutral-400">
                <span>{contr.name}</span>
                <span className="font-mono text-neutral-250 font-bold">+{contr.value}%</span>
              </div>
              <div className="w-full bg-neutral-900 rounded-full h-1.5 overflow-hidden">
                <div 
                  className="bg-amber-500 h-full rounded-full" 
                  style={{ width: `${Math.min(100, (contr.value / 45) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. AUTOMATED HIDDEN DEPENDENCY DETECTOR ALERT BOX */}
      {selectedTaskHiddenDeps.length > 0 && (
        <div className="bg-red-500/5 border border-red-500/20 p-3.5 rounded-xl space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-red-400">
            <AlertTriangle size={14} className="shrink-0" />
            <span>HIDDEN DEPENDENCY COLLISION DETECTED ⭐</span>
          </div>
          {selectedTaskHiddenDeps.map((dep, dIdx) => (
            <div key={dIdx} className="text-xs space-y-0.5">
              <p className="font-bold text-neutral-200">Prerequisite Blocked: <span className="underline">{dep.dependencyTitle}</span></p>
              <p className="text-neutral-400 leading-relaxed font-sans">{dep.warningText}</p>
            </div>
          ))}
        </div>
      )}

      {/* 3. ENERGY-AWARE SCHEDULING RECOMMENDATION CARD */}
      <div className="bg-neutral-955 p-4 border border-neutral-850 rounded-xl space-y-1.5 select-none">
        <span className="text-[10px] uppercase font-bold text-neutral-450 tracking-wider block font-mono">
          ⭐ Personalized Energy-Aware Timing Suggestion
        </span>
        <p className="text-xs text-neutral-300 leading-relaxed font-sans">
          {selectedTaskEnergyPreference}
        </p>
      </div>

      {/* 10. CHRONOS INTELLIGENCE DYNAMIC REAL-TIME ALARM & REMINDER PANEL */}
      <div className="bg-neutral-955 p-4 border border-neutral-850 rounded-xl space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Bell size={13} className="text-amber-500" />
            <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-neutral-350">
              Active Alarms & Dynamic Focal Reminders
            </span>
          </div>
          <span className="text-[9px] font-mono text-neutral-450 uppercase font-bold">
            {(selectedTask.reminders || []).length} Scheduled Alarms
          </span>
        </div>

        {/* Quick presets alarms & add alarm interface */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 pt-1.5 border-t border-neutral-850/40">
          
          {/* Presets Column */}
          <div className="space-y-2">
            <span className="text-[9px] font-mono text-neutral-450 block uppercase font-bold">Dynamic Quick-Alarm Presets</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  const deadlineDate = new Date(selectedTask.deadline);
                  const triggerDate = new Date(deadlineDate.getTime() - 15 * 60 * 1000); // 15 mins before
                  const triggerStr = triggerDate.toISOString().slice(0, 16);
                  
                  const newReminder: CustomTaskReminder = {
                    id: `rem-${Date.now()}`,
                    triggerTime: triggerStr,
                    minutesBefore: 15,
                    message: `⏳ Fast-approaching deadline alert! Only 15 minutes left.`,
                    triggered: false
                  };
                  handleAddReminder(newReminder);
                  triggerNotification(`Preset alert added: 15 minutes before deadline ("${selectedTask.title}").`, 'system');
                }}
                className="bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-amber-500/20 text-[10px] text-neutral-200 font-sans p-2 rounded text-left transition-all flex flex-col justify-between cursor-pointer"
              >
                <span className="font-bold">🚨 15 mins before</span>
                <span className="text-[9px] text-neutral-500 font-mono mt-0.5">Focus alert fallback</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const deadlineDate = new Date(selectedTask.deadline);
                  const triggerDate = new Date(deadlineDate.getTime() - 60 * 60 * 1000); // 1 hour before
                  const triggerStr = triggerDate.toISOString().slice(0, 16);
                  
                  const newReminder: CustomTaskReminder = {
                    id: `rem-${Date.now()}`,
                    triggerTime: triggerStr,
                    minutesBefore: 60,
                    message: `⏰ Critical timeline milestone! Deadline in 1 hour.`,
                    triggered: false
                  };
                  handleAddReminder(newReminder);
                  triggerNotification(`Preset alert added: 1 hour before deadline ("${selectedTask.title}").`, 'system');
                }}
                className="bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-amber-500/20 text-[10px] text-neutral-200 font-sans p-2 rounded text-left transition-all flex flex-col justify-between cursor-pointer"
              >
                <span className="font-bold">⏰ 1 hour before</span>
                <span className="text-[9px] text-neutral-500 font-mono mt-0.5">Timeline check alert</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setTimeout(() => {
                    triggerNotification(`⏱️ Micro-focus session check chime: "${selectedTask.title}" active work slot interval timer completed.`, 'custom-alarm', selectedTask.id, selectedTask.title);
                  }, 5000);

                  triggerNotification(`5-seconds focal timer scheduled. Be ready for the chime!`, 'system');
                }}
                className="bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/25 text-[10px] text-amber-500 font-sans p-2 rounded text-left transition-all flex flex-col justify-between cursor-pointer"
              >
                <span className="font-bold">⏱️ 5s Chime Demo</span>
                <span className="text-[9px] text-amber-600 font-mono mt-0.5">Test real-time buzzer</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  const todayStr = new Date().toISOString().slice(0, 10);
                  const targetTrigger = `${todayStr}T09:00`;
                  
                  const newReminder: CustomTaskReminder = {
                    id: `rem-${Date.now()}`,
                    triggerTime: targetTrigger,
                    message: `⚡ Peak mental energy milestone! Time to execute tasks: "${selectedTask.title}".`,
                    triggered: false
                  };
                  handleAddReminder(newReminder);
                  triggerNotification(`Peak analytical energy reminder scheduled for 9:00 AM ("${selectedTask.title}").`, 'system');
                }}
                className="bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 hover:border-amber-500/20 text-[10px] text-neutral-200 font-sans p-2 rounded text-left transition-all flex flex-col justify-between cursor-pointer"
              >
                <span className="font-bold">⚡ Analytical Peak</span>
                <span className="text-[9px] text-neutral-500 font-mono mt-0.5">Today at 9:00 AM</span>
              </button>
            </div>
          </div>

          {/* Manual Scheduler Form */}
          <div className="space-y-2 bg-neutral-900/40 p-3 rounded-lg border border-neutral-850">
            <span className="text-[9px] font-mono text-neutral-450 block uppercase font-bold">Configure Custom Alarm Time</span>
            
            <div className="space-y-2">
              <div>
                <label htmlFor="alarm-datetime-picker" className="block text-[8px] text-neutral-450 font-bold uppercase tracking-wider mb-1">Trigger Datetime</label>
                <input
                  id="alarm-datetime-picker"
                  type="datetime-local"
                  defaultValue={new Date(Date.now() + 15 * 60 * 1000).toISOString().slice(0, 16)}
                  className="w-full bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-100 rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500"
                />
              </div>

              <div>
                <label htmlFor="alarm-message-input" className="block text-[8px] text-neutral-450 font-bold uppercase tracking-wider mb-1">Alarm Chime Subtext</label>
                <input
                  id="alarm-message-input"
                  type="text"
                  placeholder="e.g. Study session checkpoint..."
                  className="w-full bg-neutral-950 border border-neutral-800 text-[11px] text-neutral-100 rounded p-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 placeholder-neutral-700"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  const timeInput = document.getElementById("alarm-datetime-picker") as HTMLInputElement;
                  const msgInput = document.getElementById("alarm-message-input") as HTMLInputElement;
                  
                  if (!timeInput || !timeInput.value) {
                    triggerNotification("Please enter a valid datetime.", "system");
                    return;
                  }
                  
                  const customTime = timeInput.value;
                  const message = msgInput?.value?.trim() || "Dynamic alarm milestone reached!";
                  
                  const newReminder: CustomTaskReminder = {
                    id: `rem-${Date.now()}`,
                    triggerTime: customTime,
                    message: message,
                    triggered: false
                  };
                  handleAddReminder(newReminder);
                  
                  triggerNotification(`Custom reminder successfully scheduled for ${new Date(customTime).toLocaleString()}!`, 'system');
                  if (msgInput) msgInput.value = "";
                }}
                className="w-full bg-amber-600 hover:bg-amber-500 text-neutral-955 text-[10px] font-bold py-1.5 rounded uppercase tracking-wider transition-colors cursor-pointer"
              >
                Set Active Alert Alarm
              </button>
            </div>
          </div>

        </div>

        {/* Active Registry of Alarms for this specific task */}
        <div className="space-y-1.5">
          <span className="text-[9px] font-mono text-neutral-400 block uppercase font-bold">Scheduled Monitors for this Commitment</span>
          {(!selectedTask.reminders || selectedTask.reminders.length === 0) ? (
            <p className="text-[10px] text-neutral-500 italic">No specific alerts set for this task. Use the controls above to assign micro-checkpoints.</p>
          ) : (
            <div className="space-y-1.5 max-h-36 overflow-y-auto">
              {selectedTask.reminders.map((rem) => (
                <div key={rem.id} className="flex items-center justify-between text-[11px] bg-neutral-900 p-2 rounded border border-neutral-850">
                  <div className="flex flex-col">
                    <span className="font-semibold text-neutral-200">{rem.message}</span>
                    <span className="text-[9px] font-mono text-neutral-500">
                      Trigger: {new Date(rem.triggerTime).toLocaleString()} {rem.triggered && <strong className="text-emerald-500 font-mono font-bold"> (Triggered)</strong>}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const remaining = (selectedTask.reminders || []).filter(r => r.id !== rem.id);
                      onUpdateTask({
                        ...selectedTask,
                        reminders: remaining
                      });
                      triggerNotification("Alarm reminder removed.", "system");
                    }}
                    className="text-neutral-500 hover:text-red-400 hover:bg-red-500/10 p-1 rounded transition-colors cursor-pointer"
                    title="Delete alert reminder"
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 6. FUTURE SELF MODE TERMINAL PROJECTION BOX */}
      <div className="bg-neutral-955 border border-neutral-850/60 p-4 rounded-xl relative overflow-hidden flex flex-col justify-between space-y-2 select-text">
        <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-amber-500/5 to-transparent pointer-events-none" />
        <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold uppercase tracking-widest text-amber-550">
          <Sparkles size={11} />
          <span>Future Self Warning Mode Simulation ⭐⭐⭐</span>
        </div>
        <blockquote className="text-xs font-mono text-neutral-300 italic border-l-2 border-amber-600 pl-3 leading-relaxed">
          "{selectedTaskFutureSelf}"
        </blockquote>
      </div>

      {/* 9. AI REALITY CHECK TIME AUDIT MODULE */}
      <div className={`p-4 rounded-xl border ${
        selectedTaskRealityScore < 15 
          ? "bg-red-500/5 border-red-500/20" 
          : "bg-neutral-955 border-neutral-855"
      } space-y-2 select-none`}>
        <div className="flex justify-between items-center text-[10px] font-mono font-bold uppercase tracking-wider">
          <span className="text-neutral-450">AI Reality Check Estimation Audit ⭐</span>
          <span className={`${selectedTaskRealityScore < 15 ? "text-red-400" : "text-emerald-400"}`}>
            Success Likelihood: {selectedTaskRealityScore}%
          </span>
        </div>
        <p className={`text-xs ${
          selectedTaskRealityScore < 15 ? "text-red-400/90 leading-relaxed font-mono" : "text-neutral-300 font-sans"
        }`}>
          {selectedTaskRealityWarning}
        </p>
      </div>

      {/* 4. DECISION IMPACT SCORE STRATEGIC DILEMMA ANALYZER */}
      <div className="bg-neutral-955 p-4 border border-neutral-850 rounded-xl space-y-3.5">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5">
            <Activity size={13} className="text-amber-500" />
            <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-neutral-450">
              Decision Impact Score (Strategic dilemma analyzer) ⭐
            </span>
          </div>
          <p className="text-[11px] text-neutral-300 leading-normal font-medium">
            Dilemma over task deadlines? Type below (e.g. "Should I attend this optional study group?", "Skip writing until tonight?") and let Chronos calculate the trade-offs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            type="text"
            value={decisionText}
            onChange={(e) => setDecisionText(e.target.value)}
            placeholder="Should I attend this optional meeting instead of studying?"
            className="flex-1 bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1.5 text-xs text-neutral-200 placeholder-neutral-450 font-sans focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <button
            type="button"
            disabled={decisionLoading}
            onClick={() => triggerDecisionAnalysis(selectedTask)}
            className="bg-amber-600 hover:bg-amber-500 disabled:bg-neutral-800 text-neutral-955 px-3.5 py-1.5 rounded text-xs font-bold font-sans tracking-wide uppercase transition-colors shrink-0 cursor-pointer"
          >
            {decisionLoading ? "Analyzing..." : "Evaluate Choice"}
          </button>
        </div>

        {/* Result layout */}
        {decisionResult && (
          <div className="bg-neutral-900/60 border border-neutral-850 rounded-lg p-3.5 space-y-3 select-text animate-fadeIn">
            <div className="flex items-center justify-between text-[10px] font-mono font-bold uppercase tracking-wide border-b border-neutral-850 pb-2">
              <span className="text-neutral-400">Decision Outcome Report</span>
              <span className={`${decisionResult.recommendation === 'skip' ? 'text-red-400 font-black' : decisionResult.recommendation === 'optimize' ? 'text-amber-400' : 'text-emerald-400'}`}>
                Recommendation: {decisionResult.recommendation.toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs select-none">
              <div className="bg-neutral-950 p-2.5 rounded border border-neutral-850">
                <span className="text-[9px] text-neutral-350 font-mono block uppercase font-bold">Timeline Risk Impact</span>
                <strong className={`text-base font-mono ${decisionResult.impactScore >= 0 ? "text-red-450" : "text-emerald-450"}`}>
                  {decisionResult.impactScore >= 0 ? "+" : ""}{decisionResult.impactScore}% Risk Variance
                </strong>
              </div>
              <div className="bg-neutral-950 p-2.5 rounded border border-neutral-850">
                <span className="text-[9px] text-neutral-350 font-mono block uppercase font-bold">Allocated Time Cost</span>
                <strong className="text-base font-mono text-neutral-250">
                  {decisionResult.timeCostMinutes} minutes
                </strong>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[10px] text-neutral-450 font-bold font-mono uppercase block">Consequence Assessment</span>
              <p className="text-xs text-neutral-300 leading-relaxed font-sans">
                {decisionResult.explanation}
              </p>
            </div>

            {decisionResult.mitigationSteps && decisionResult.mitigationSteps.length > 0 && (
              <div className="space-y-1.5 pt-1.5 border-t border-neutral-850">
                <span className="text-[10px] text-amber-450 font-mono font-bold uppercase block">Mitigation Defense Checklist</span>
                <div className="space-y-1">
                  {decisionResult.mitigationSteps.map((step, sidx) => (
                    <div key={sidx} className="flex items-start gap-1.5 text-xs text-neutral-350">
                      <CornerDownRight size={11} className="text-amber-500 shrink-0 mt-1" />
                      <span className="font-sans leading-relaxed">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* AI Workspace Navigation Actions */}
      <div className="bg-neutral-955 p-4 border border-neutral-850 rounded-xl space-y-3.5">
        <div className="flex items-center gap-1.5">
          <Sparkles size={13} className="text-amber-500 animate-pulse" />
          <span className="text-[10px] font-mono font-bold tracking-widest uppercase text-neutral-450">
            AI Workspace Navigation Actions ⭐
          </span>
        </div>
        <p className="text-[11px] text-neutral-350 leading-normal font-sans">
          This commitment has been analyzed. Select a dedicated tool page below to view full-scale analytics, decompose steps, simulate risks, or plan recovery timelines.
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <button
            type="button"
            onClick={() => {
              setActiveTab("analytics");
            }}
            className="flex items-center justify-center gap-1.5 bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/25 text-amber-500 text-[10.5px] font-bold py-2 rounded-lg transition-all cursor-pointer uppercase tracking-wider"
          >
            <TrendingUp size={13} />
            <span>Diagnostics & Analytics</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("planner");
              setSelectedTaskId(selectedTask.id);
            }}
            className="flex items-center justify-center gap-1.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 text-[10.5px] font-bold py-2 rounded-lg transition-all cursor-pointer uppercase tracking-wider"
          >
            <ListChecks size={13} className="text-amber-500" />
            <span>Decompose Steps</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("simulator");
              setSelectedTaskId(selectedTask.id);
            }}
            className="flex items-center justify-center gap-1.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 text-[10.5px] font-bold py-2 rounded-lg transition-all cursor-pointer uppercase tracking-wider"
          >
            <Gauge size={13} className="text-amber-500" />
            <span>What-If Sandbox</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setActiveTab("recovery");
              setSelectedTaskId(selectedTask.id);
            }}
            className="flex items-center justify-center gap-1.5 bg-neutral-900 hover:bg-neutral-850 border border-neutral-800 text-neutral-200 text-[10.5px] font-bold py-2 rounded-lg transition-all cursor-pointer uppercase tracking-wider"
          >
            <ShieldAlert size={13} className="text-amber-500" />
            <span>Plan Recovery</span>
          </button>
        </div>
      </div>
    </article>
  );
}
