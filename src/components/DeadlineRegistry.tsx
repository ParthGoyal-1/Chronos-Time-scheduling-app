/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { Check, Clock, Trash2 } from "lucide-react";
import { Task } from "../types";

/**
 * Properties accepted by the DeadlineRegistry component.
 */
interface DeadlineRegistryProps {
  /** Ordered list of structured tasks to display */
  sortedTasks: Task[];
  /** The currently focused active task, if any */
  selectedTask: Task | undefined;
  /** Triggered when selecting a task item container */
  onSelectTask: (id: string) => void;
  /** Triggered when checking or unchecking completion state */
  onToggleComplete: (id: string) => void;
  /** Triggered when choosing to delete a task item */
  onDeleteTask: (id: string) => void;
}

/**
 * DeadlineRegistry Component
 * Renders an interactive sidebar list containing all system deadlines, ordered
 * dynamically by their calculated priorities and risk parameters. It includes complete
 * support for selecting, completing, or removing specific targets with real-time UI synchronization.
 * 
 * @param props Component parameters matching the DeadlineRegistryProps interface.
 */
export default function DeadlineRegistry({
  sortedTasks,
  selectedTask,
  onSelectTask,
  onToggleComplete,
  onDeleteTask
}: DeadlineRegistryProps) {
  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg flex-1 h-min-0 overflow-y-auto">
      <div className="flex justify-between items-center border-b border-neutral-850 pb-3 mb-3 select-none">
        <h2 className="text-xs font-mono font-bold text-neutral-200 uppercase tracking-wider">
          Deadline Registry
        </h2>
        <span className="text-[10px] text-neutral-350 font-mono tracking-wider font-medium">
          Sorted by AI Priority Score
        </span>
      </div>

      <div className="space-y-2.5">
        {sortedTasks.map((task) => {
          const isSelected = selectedTask?.id === task.id;
          
          // Urgency/Color scheme
          const badgeColor = 
            task.isCompleted ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" :
            task.riskLevel === "high" ? "bg-red-500/10 text-red-400 border-red-500/20" :
            task.riskLevel === "medium" ? "bg-amber-500/10 text-amber-500 border-amber-500/20" :
            "bg-neutral-800 text-neutral-400 border-neutral-750";

          return (
            <div
              key={task.id}
              id={`task-item-${task.id}`}
              onClick={() => {
                onSelectTask(task.id);
              }}
              className={`p-3.5 border rounded-xl cursor-pointer transition-all text-left flex items-start gap-3 relative overflow-hidden ${
                isSelected
                  ? "bg-neutral-950 border-amber-500 shadow-lg shadow-amber-500/5 ring-1 ring-amber-500/20"
                  : "bg-neutral-955 border-neutral-855 hover:border-neutral-700 hover:bg-neutral-950/80"
              }`}
            >
              {/* Tiny color indicator side tab */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-1 ${
                  task.isCompleted ? "bg-emerald-505" :
                  task.riskLevel === "high" ? "bg-red-500" :
                  task.riskLevel === "medium" ? "bg-amber-500" : "bg-neutral-700"
                }`}
              ></div>

              <button
                id={`btn-complete-task-${task.id}`}
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleComplete(task.id);
                }}
                className={`h-5 w-5 mt-0.5 rounded-full flex items-center justify-center border transition-all shrink-0 cursor-pointer ${
                  task.isCompleted
                    ? "bg-emerald-600 border-emerald-505 text-neutral-950"
                    : "border-neutral-700 hover:border-amber-500 bg-neutral-900"
                }`}
                aria-label={`Mark task ${task.title} as completed`}
              >
                {task.isCompleted && <Check size={11} className="stroke-[3]" />}
              </button>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <h3 className={`text-xs font-bold leading-snug truncate font-sans ${task.isCompleted ? "line-through text-neutral-550" : "text-neutral-100"}`}>
                    {task.title}
                  </h3>
                  <span className="text-[10px] font-mono text-neutral-450 shrink-0 select-none bg-neutral-950 px-1.5 py-0.5 rounded border border-neutral-850">
                    Priority {task.calculatedPriorityScore || 50}
                  </span>
                </div>

                <p className="text-[11px] text-neutral-350 line-clamp-1 font-sans">
                  {task.description || "No description provided."}
                </p>

                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <span className={`text-[9px] font-sans font-bold uppercase tracking-wide px-1.5 py-0.5 rounded border ${badgeColor}`}>
                    {task.isCompleted ? "Completed" : task.riskLevel.toUpperCase() + " RISK"}
                  </span>
                  <span className="text-[10px] font-mono text-neutral-450 flex items-center gap-1">
                    <Clock size={11} />
                    {task.missed ? (
                      <span className="text-red-400 font-bold">MISSED</span>
                    ) : (
                      <span>Due: {new Date(task.deadline).toLocaleDateString()}</span>
                    )}
                  </span>
                </div>
              </div>

              <div className="self-center">
                <button
                  id={`btn-delete-task-${task.id}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteTask(task.id);
                  }}
                  className="text-neutral-600 hover:text-red-400 p-1 rounded hover:bg-neutral-900 duration-150 cursor-pointer"
                  aria-label={`Delete task ${task.title}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
