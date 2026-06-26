/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Sparkles, Loader2, Plus, Check, ListChecks, Clock } from "lucide-react";
import { Task, SubTask } from "../types";

/**
 * Properties accepted by the TaskDecomposer component.
 */
interface TaskDecomposerProps {
  /** The parent task context to be divided into operational steps */
  task: Task;
  /** Callback triggered when subtasks are auto-generated or modified manually */
  onUpdateSubtasks: (taskId: string, subtasks: SubTask[]) => void;
}

/**
 * TaskDecomposer Component
 * Deconstructs high-risk or comprehensive project objectives into an structured step list,
 * using backend AI suggestions or direct manual entry.
 * 
 * @param props Component parameters matching the TaskDecomposerProps interface.
 */
export default function TaskDecomposer({ task, onUpdateSubtasks }: TaskDecomposerProps) {
  const [decomposing, setDecomposing] = useState(false);
  const [newSubtaskTitle, setNewSubtaskTitle] = useState("");
  const [newSubtaskDur, setNewSubtaskDur] = useState(30);

  /**
   * Dispatches a remote API request to automatically decompose the parent task title
   * and description into an aligned list of granular subtasks.
   */
  const triggerDecomposition = async () => {
    setDecomposing(true);
    try {
      const response = await fetch("/api/decompose-task", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: task.title, description: task.description }),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.subtasks && data.subtasks.length > 0) {
          onUpdateSubtasks(task.id, data.subtasks);
        }
      }
    } catch (err) {
      console.error("Failed to decompose task", err);
    } finally {
      setDecomposing(false);
    }
  };

  /**
   * Packs manual subtask inputs, calculates timeslots, and appends to existing list.
   * @param e Form trigger event.
   */
  const handleAddManual = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubtaskTitle.trim()) return;
    
    // Automatically calculate a timeslot based on existing lengths
    const existingMinutes = task.subtasks.reduce((sum, s) => sum + s.durationMinutes, 0);
    const startHour = 9 + Math.floor(existingMinutes / 60);
    const startMin = existingMinutes % 60;
    const endMinutes = (startMin + (Number(newSubtaskDur) || 30)) % 60;
    const endHour = startHour + Math.floor((startMin + (Number(newSubtaskDur) || 30)) / 60);
    
    const pad = (n: number) => n.toString().padStart(2, "0");
    const ampm = (h: number) => h >= 12 ? "PM" : "AM";
    const hr = (h: number) => { const r = h % 12; return r === 0 ? 12 : r; };
    const calculatedSlot = `${hr(startHour)}:${pad(startMin)} ${ampm(startHour)} - ${hr(endHour)}:${pad(endMinutes)} ${ampm(endHour)}`;

    const manualSub: SubTask = {
      id: `man-${Date.now()}`,
      title: newSubtaskTitle.trim(),
      durationMinutes: Number(newSubtaskDur) || 30,
      completed: false,
      timeSlot: calculatedSlot
    };
    onUpdateSubtasks(task.id, [...task.subtasks, manualSub]);
    setNewSubtaskTitle("");
  };

  const toggleSubtask = (subId: string) => {
    const updated = task.subtasks.map((sub) =>
      sub.id === subId ? { ...sub, completed: !sub.completed } : sub
    );
    onUpdateSubtasks(task.id, updated);
  };

  const deleteSubtask = (subId: string) => {
    const updated = task.subtasks.filter((sub) => sub.id !== subId);
    onUpdateSubtasks(task.id, updated);
  };

  const totalMinutes = task.subtasks.reduce((acc, s) => acc + (s.completed ? 0 : s.durationMinutes), 0);
  const totalHours = (totalMinutes / 60).toFixed(1);

  return (
    <section 
      id={`de decomposer-${task.id}`}
      className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg space-y-4"
      aria-labelledby={`decomposer-title-${task.id}`}
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-850 pb-3">
        <div>
          <h3 id={`decomposer-title-${task.id}`} className="text-xs font-mono font-bold text-neutral-100 flex items-center gap-2">
            <ListChecks size={15} className="text-amber-500" aria-hidden="true" />
            <span>AI FOCUS BLOCK MICRO-PLANNER</span>
          </h3>
          <p className="text-[11px] text-neutral-400 mt-0.5">
            Generates tight, actionable focus sprints to reduce high administrative friction. No more large intimidating tasks.
          </p>
        </div>

        <button
          id={`btn-decompose-${task.id}`}
          onClick={triggerDecomposition}
          disabled={decomposing}
          className="flex items-center gap-1.5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:from-neutral-800 disabled:text-neutral-500 text-neutral-950 font-sans text-xs font-bold px-4 py-1.5 rounded-lg border border-amber-500/20 shadow-md cursor-pointer uppercase tracking-wider shrink-0 transition-all"
        >
          {decomposing ? (
            <>
              <Loader2 size={12} className="animate-spin" />
              <span>Slicing Steps...</span>
            </>
          ) : (
            <>
              <Sparkles size={12} />
              <span>{task.subtasks.length > 0 ? "Re-Generate Focus Blocks" : "Generate Focus Blocks"}</span>
            </>
          )}
        </button>
      </div>

      {/* Focus Blocks Layout & Timeline */}
      {task.subtasks.length > 0 ? (
        <div className="space-y-3.5">
          <div className="flex justify-between items-center text-[10px] uppercase text-neutral-450 font-bold bg-neutral-950 px-3 py-1.5 rounded border border-neutral-850 select-none font-mono">
            <span>Chronological Task Sequence</span>
            <span className="text-amber-400 font-bold font-sans">Remaining Focus Sprint: {totalHours} hrs</span>
          </div>

          <div className="relative pl-5 space-y-3.5">
            {/* Timeline vertical bar */}
            <div className="absolute left-[7px] top-1.5 bottom-1.5 w-[1.2px] bg-neutral-800" />

            {task.subtasks.map((sub, idx) => (
              <div 
                key={sub.id} 
                className={`relative flex items-center justify-between gap-3 p-3 rounded-xl border text-xs font-sans transition-all ${
                  sub.completed
                    ? "bg-neutral-950/40 border-neutral-850/50 text-neutral-500"
                    : "bg-neutral-950 border-neutral-850 text-neutral-200 shadow-sm"
                }`}
              >
                {/* Visual timeline pointer node */}
                <div className={`absolute -left-[20px] top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border ${sub.completed ? 'bg-amber-600 border-amber-700' : 'bg-neutral-900 border-neutral-700'}`} />

                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <button
                    id={`btn-check-sub-${sub.id}`}
                    type="button"
                    onClick={() => toggleSubtask(sub.id)}
                    className={`h-4.5 w-4.5 rounded flex items-center justify-center border transition-all cursor-pointer shrink-0 ${
                      sub.completed
                        ? "bg-amber-600 border-amber-500 text-neutral-950"
                        : "border-neutral-750 bg-neutral-900 hover:border-amber-500"
                    }`}
                    aria-label={`Mark step as completed`}
                  >
                    {sub.completed && <Check size={10} className="stroke-[3]" />}
                  </button>

                  <div className="min-w-0">
                    {/* Time block badge */}
                    {sub.timeSlot && (
                      <span className={`inline-flex items-center gap-1 text-[9px] font-mono font-bold uppercase ${sub.completed ? 'text-neutral-600' : 'text-amber-400 bg-amber-500/5 border border-amber-500/10'} px-1.5 py-0.5 rounded leading-none mb-1`}>
                        <Clock size={9} />
                        {sub.timeSlot}
                      </span>
                    )}
                    <p className={`text-xs ${sub.completed ? "line-through text-neutral-505" : "text-neutral-200 font-medium"} leading-snug break-words`}>
                      {sub.title}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0 ml-2 select-none">
                  <span className="text-[10px] font-mono text-neutral-500 bg-neutral-900 border border-neutral-855 px-1.5 py-0.5 rounded">
                    {sub.durationMinutes}m duration
                  </span>
                  <button
                    id={`btn-delete-sub-${sub.id}`}
                    onClick={() => deleteSubtask(sub.id)}
                    className="text-[10px] text-red-400/80 hover:text-red-400 uppercase font-black font-sans cursor-pointer py-1 block"
                    aria-label={`Delete step`}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-neutral-950 border border-neutral-850 rounded-lg p-5 text-center select-none">
          <p className="text-xs text-neutral-400 leading-relaxed font-sans">
            No micro focus blocks generated yet. Click the decomp button or insert manual sprints below to convert big plans into manageable tasks.
          </p>
        </div>
      )}

      {/* Manual subtask adder */}
      <form onSubmit={handleAddManual} className="flex flex-wrap items-center gap-3 bg-neutral-950 p-3 rounded-xl border border-neutral-850">
        <div className="flex-1 min-w-[200px]">
          <label htmlFor={`new-subtask-${task.id}`} className="sr-only">Description of focus block</label>
          <input
            id={`new-subtask-${task.id}`}
            type="text"
            placeholder="e.g. Draft primary lab apparatus parameters outline..."
            value={newSubtaskTitle}
            onChange={(e) => setNewSubtaskTitle(e.target.value)}
            className="w-full bg-transparent focus:outline-none text-xs text-neutral-100 placeholder-neutral-450 px-1 font-sans"
            autoComplete="off"
          />
        </div>

        <div className="flex items-center gap-1.5">
          <label htmlFor={`new-duration-${task.id}`} className="sr-only">Focus duration in minutes</label>
          <input
            id={`new-duration-${task.id}`}
            type="number"
            min="5"
            max="480"
            value={newSubtaskDur}
            onChange={(e) => setNewSubtaskDur(Number(e.target.value))}
            className="bg-neutral-900 border border-neutral-800 rounded text-xs font-mono text-center text-amber-400 p-1 w-14 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          <span className="text-[10px] text-neutral-500 font-mono">min block</span>
        </div>

        <button
          id={`btn-add-manual-${task.id}`}
          type="submit"
          className="bg-neutral-900 border border-neutral-800 hover:border-amber-500/20 text-neutral-200 hover:text-amber-400 p-1.5 px-3 text-xs rounded-lg transition-all cursor-pointer font-sans font-bold flex items-center gap-1 shadow-sm"
          aria-label="Add custom focus sprint step"
        >
          <Plus size={12} className="stroke-[2.5]" />
          <span>Queue Sprint</span>
        </button>
      </form>
    </section>
  );
}
