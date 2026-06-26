/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { Sparkles, Loader2, Calendar, Clipboard, Check, Mail, Info, RefreshCw } from "lucide-react";
import { Task, RecoveryPlanResult, NegotiationDraft } from "../types";

/**
 * Properties accepted by the RecoveryPlanner component.
 */
interface RecoveryPlannerProps {
  /** Task array loaded from main app state database */
  tasks: Task[];
  /** Focused task ID for alignment recovery, if coordinated externally */
  selectedTaskId?: string;
  /** Callback indicating selected target modification */
  onSelectTaskId?: (id: string) => void;
}

/**
 * RecoveryPlanner Component
 * Guides scheduling recovery and drafts context-aware emails to adjust project parameters
 * when deadlines are flagged at risk or missed entirely.
 * 
 * @param props Component parameters matching the RecoveryPlannerProps interface.
 */
export default function RecoveryPlanner({ 
  tasks,
  selectedTaskId: propSelectedTaskId,
  onSelectTaskId: propOnSelectTaskId,
}: RecoveryPlannerProps) {
  const [localSelectedTaskId, setLocalSelectedTaskId] = useState("");
  const [loadingRecovery, setLoadingRecovery] = useState(false);
  const [recoveryPlan, setRecoveryPlan] = useState<RecoveryPlanResult | null>(null);

  // Negotiation section states
  const [recipient, setRecipient] = useState("Professor / Manager");
  const [negotiationReason, setNegotiationReason] = useState("Significant schedule compression and overlapping course exams");
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [draft, setDraft] = useState<NegotiationDraft | null>(null);
  const [copied, setCopied] = useState(false);

  // Filter tasks that require recovery intervention: either missed or higher than low risk
  const recoveryTasks = useMemo(() => {
    return tasks.filter((t) => !t.isCompleted && (t.missed || t.riskLevel !== "low"));
  }, [tasks]);
  
  const selectedTaskId = propSelectedTaskId !== undefined 
    ? (propSelectedTaskId || (recoveryTasks[0]?.id || tasks[0]?.id || "")) 
    : (localSelectedTaskId || (recoveryTasks[0]?.id || tasks[0]?.id || ""));

  /**
   * Propagates focused task identifier updates through parent or local state.
   * @param id Target unique identifier.
   */
  const setSelectedTaskId = (id: string) => {
    if (propOnSelectTaskId) {
      propOnSelectTaskId(id);
    } else {
      setLocalSelectedTaskId(id);
    }
  };

  const selectedTask = useMemo(() => {
    return tasks.find((t) => t.id === selectedTaskId) || recoveryTasks[0] || tasks[0];
  }, [tasks, selectedTaskId, recoveryTasks]);

  /**
   * Queries server API endpoint to evaluate timeline parameters and generate
   * a re-aligned recovery steps sequence for the selected task.
   */
  const handleGenerateRecovery = async () => {
    if (!selectedTask) return;
    setLoadingRecovery(true);
    try {
      const otherTasks = tasks.filter((t) => t.id !== selectedTask.id && !t.isCompleted);
      const response = await fetch("/api/generate-recovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ task: selectedTask, otherTasks }),
      });
      if (response.ok) {
        const data = await response.json();
        setRecoveryPlan(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingRecovery(false);
    }
  };

  const handleGenerateDraft = async () => {
    if (!selectedTask) return;
    setLoadingDraft(true);
    setCopied(false);
    try {
      const response = await fetch("/api/draft-extension", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          task: selectedTask,
          recipient,
          reason: negotiationReason,
        }),
      });
      if (response.ok) {
        const data = await response.json();
        setDraft(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingDraft(false);
    }
  };

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <section
      id="recovery-crisis-planner"
      className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-xl"
      aria-labelledby="recovery-heading"
    >
      <div className="border-b border-neutral-800 pb-3 mb-4">
        <h2 id="recovery-heading" className="text-sm font-mono font-bold text-neutral-100 flex items-center gap-2">
          <Calendar size={16} className="text-amber-500" aria-hidden="true" />
          <span>RECOVERY PLANNER & NEGOTIATION ADVISOR</span>
        </h2>
        <p className="text-xs text-neutral-400 mt-0.5">
          Generate concrete timelines to salvage missed/at-risk deadlines and compose smart negotiation scripts.
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-neutral-950 border border-neutral-850 rounded-lg p-6 text-center select-none">
          <p className="text-xs text-neutral-400">Please seed or create an at-risk task first.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Timeline Planner Card */}
          <div className="space-y-4">
            <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-850">
              <h3 className="text-xs font-bold text-neutral-200 uppercase tracking-wider mb-2.5 font-sans">
                Timeline Rescue Schedule
              </h3>

              <div className="space-y-3">
                <div>
                  <label htmlFor="recovery-task-select" className="block text-[10px] text-neutral-400 font-bold uppercase tracking-wider mb-1.5 font-sans">
                    Target Task
                  </label>
                  <select
                    id="recovery-task-select"
                    value={selectedTaskId}
                    onChange={(e) => {
                      setSelectedTaskId(e.target.value);
                      setRecoveryPlan(null);
                      setDraft(null);
                    }}
                    className="w-full bg-neutral-900 border border-neutral-800 text-xs text-neutral-250 rounded px-2.5 py-2 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  >
                    <option value="" disabled>-- Select task --</option>
                    {tasks.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.title} {t.missed ? "(MISSED)" : `(${t.riskLevel.toUpperCase()} RISK)`}
                      </option>
                    ))}
                  </select>
                </div>

                <button
                  id="btn-generate-recovery"
                  onClick={handleGenerateRecovery}
                  disabled={loadingRecovery || !selectedTask}
                  className="w-full h-9 flex items-center justify-center gap-1 bg-neutral-800 hover:bg-neutral-700 text-amber-500 hover:text-amber-400 disabled:text-neutral-500 disabled:bg-neutral-900 border border-neutral-750 rounded text-xs font-bold font-sans cursor-pointer transition-all uppercase tracking-wider"
                >
                  {loadingRecovery ? (
                    <>
                      <Loader2 size={13} className="animate-spin" />
                      <span>Re-aligning Time Commitments...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles size={13} />
                      <span>Generate Revised Recovery Plan</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Display Recovery Plan step-by-step timeline */}
            {recoveryPlan ? (
              <div id="recovery-plan-results" className="bg-neutral-950 border border-neutral-850 rounded-xl p-4 space-y-4.5 animate-fadeIn">
                <div className="border-l-2 border-amber-500 pl-3">
                  <p className="text-xs font-sans text-neutral-300 italic leading-relaxed">
                    "{recoveryPlan.message}"
                  </p>
                </div>

                <div className="space-y-3">
                  {recoveryPlan.steps?.map((step, idx) => (
                    <div key={idx} className="relative pl-5 flex gap-3 text-xs">
                      {/* Visual vertical dot connector timeline line */}
                      <div className="absolute left-0.5 top-1.5 w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                      {idx < (recoveryPlan.steps?.length ?? 1) - 1 && (
                        <div className="absolute left-1 top-3.5 w-0.5 h-11 bg-neutral-800"></div>
                      )}

                      <div className="flex-1">
                        <span className="block text-[10px] font-mono uppercase text-amber-400 font-bold">
                          {step.day} &bull; {step.timeSlot}
                        </span>
                        <span className="text-neutral-250 font-sans leading-relaxed">
                          {step.focus}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-neutral-950/45 border border-neutral-855 border-dashed rounded-xl p-6 text-center select-none">
                <Info size={18} className="text-neutral-600 mx-auto mb-2" />
                <p className="text-[11px] text-neutral-500 font-sans">
                  Generate revised schedules above. AI prioritizes recovery path workflows.
                </p>
              </div>
            )}
          </div>

          {/* Smart deadline negotiator card */}
          <div className="bg-neutral-950 p-4 rounded-xl border border-neutral-850 flex flex-col justify-between">
            <div className="space-y-3.5">
              <h3 className="text-xs font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2 font-sans border-b border-neutral-900 pb-2">
                <Mail size={13} className="text-amber-500 animate-pulse" />
                <span>Smart Deadline negotiator</span>
              </h3>

              <div>
                <label htmlFor="negotiation-recipient" className="block text-[10px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-sans">
                  Recipient Role / Name
                </label>
                <input
                  id="negotiation-recipient"
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-200"
                  placeholder="e.g. Professor Higgins, Sarah CEO"
                />
              </div>

              <div>
                <label htmlFor="negotiation-reason" className="block text-[10px] text-neutral-455 font-bold uppercase tracking-wider mb-1 font-sans">
                  Diplomatic Reason
                </label>
                <input
                  id="negotiation-reason"
                  type="text"
                  value={negotiationReason}
                  onChange={(e) => setNegotiationReason(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-200"
                  placeholder="e.g. overlapping deadlines, research depth"
                />
              </div>

              <button
                id="btn-draft-negotiation"
                onClick={handleGenerateDraft}
                disabled={loadingDraft || !selectedTask}
                className="w-full h-8 flex items-center justify-center gap-1.5 bg-neutral-900 hover:bg-neutral-800 text-neutral-200 hover:text-amber-400 border border-neutral-800 rounded text-xs font-sans font-medium cursor-pointer transition-colors"
              >
                {loadingDraft ? (
                  <>
                    <Loader2 size={12} className="animate-spin" />
                    <span>Styling Request...</span>
                  </>
                ) : (
                  <>
                    <Sparkles size={11} />
                    <span>Compile Extension Pitch</span>
                  </>
                )}
              </button>

              {/* Draft Email layout body */}
              {draft && (
                <div id="negotiation-draft-result" className="bg-neutral-900 border border-neutral-850 rounded p-3 space-y-2.5 relative select-text animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="text-[9px] font-mono text-neutral-500 font-bold uppercase">Email Preview</span>
                    <button
                      id="btn-copy-draft"
                      onClick={() => copyToClipboard(`Subject: ${draft.subject}\n\n${draft.body}`)}
                      className="text-[9px] text-amber-500 hover:text-amber-400 flex items-center gap-1 font-bold cursor-pointer font-sans"
                    >
                      {copied ? (
                        <>
                          <Check size={10} className="text-green-500 animate-pulse" />
                          <span className="text-green-400 font-sans">Copied!</span>
                        </>
                      ) : (
                        <>
                          <Clipboard size={10} />
                          <span>Copy draft</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="space-y-1.5 text-[11px] font-sans">
                    <div className="text-neutral-400 break-words font-mono">
                      <strong>Subject:</strong> {draft.subject}
                    </div>
                    <pre className="text-neutral-300/90 whitespace-pre-wrap select-text leading-relaxed border-t border-neutral-850 pt-2 font-sans bg-neutral-950 p-2 rounded">
                      {draft.body}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
