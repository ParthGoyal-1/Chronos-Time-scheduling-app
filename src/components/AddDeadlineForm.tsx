/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Plus } from "lucide-react";

/**
 * Properties accepted by the AddDeadlineForm component.
 */
interface AddDeadlineFormProps {
  /**
   * Callback triggered when a new target deadline is validated and submitted.
   * @param taskData Object containing target metadata initialized by the form fields.
   */
  onAddTask: (taskData: {
    title: string;
    description: string;
    deadline: string;
    estimatedHours: number;
    importance: "critical" | "high" | "medium" | "low";
    category: string;
  }) => void;
}

/**
 * AddDeadlineForm Component
 * Renders a specialized entry form for scheduling raw target deadlines with custom
 * priority metrics, importance tags, and estimated durations.
 * 
 * @param props - Component parameters including custom callback triggers.
 */
export default function AddDeadlineForm({ onAddTask }: AddDeadlineFormProps) {
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  
  // Set the default deadline to exactly 48 hours into the future, form-ready format
  const [newDeadline, setNewDeadline] = useState(() => {
    return new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString().slice(0, 10);
  });
  
  const [newHours, setNewHours] = useState(2);
  const [newImportance, setNewImportance] = useState<"critical" | "high" | "medium" | "low">("high");
  const [newCategory, setNewCategory] = useState("Academic");

  /**
   * Evaluates input parameters, constructs a robust target timestamp, and propagates
   * the newly initialized task parameters up to the active application state database.
   * 
   * @param e Form submittal event structure.
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    // Apply end-of-day default offset if selecting a simple date string
    const finalDeadline = newDeadline 
      ? `${newDeadline}T23:59` 
      : new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString().slice(0, 16);

    onAddTask({
      title: newTitle.trim(),
      description: newDesc.trim(),
      deadline: finalDeadline,
      estimatedHours: Number(newHours) || 2,
      importance: newImportance,
      category: newCategory,
    });

    // Restore default values upon successful validation and propagation
    setNewTitle("");
    setNewDesc("");
    setNewDeadline(new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString().slice(0, 10));
    setNewHours(2);
    setNewImportance("high");
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg flex flex-col justify-between">
      <h2 className="text-xs font-mono font-bold text-neutral-200 uppercase tracking-wider mb-4 border-b border-neutral-850 pb-2">
        Add Target Deadline
      </h2>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label htmlFor="task-title" className="block text-[10px] text-neutral-450 font-bold uppercase tracking-wider mb-1">
            Task Title
          </label>
          <input
            id="task-title"
            type="text"
            required
            placeholder="e.g. History Presentation Pitch"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-100 rounded p-2.5"
          />
        </div>

        <div>
          <label htmlFor="task-desc" className="block text-[10px] text-neutral-450 font-bold uppercase tracking-wider mb-1">
            Description
          </label>
          <textarea
            id="task-desc"
            rows={2}
            placeholder="Focus parameters, specific sources..."
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            className="w-full bg-neutral-950 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-100 rounded p-2.5 resize-none"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="task-deadline" className="block text-[10px] text-neutral-450 font-bold uppercase tracking-wider mb-1">
              Deadline
            </label>
            <input
              id="task-deadline"
              type="date"
              required
              value={newDeadline}
              onChange={(e) => setNewDeadline(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-100 rounded p-2.5"
            />
          </div>

          <div>
            <label htmlFor="task-hours" className="block text-[10px] text-neutral-450 font-bold uppercase tracking-wider mb-1">
              Prep Duration (Hours)
            </label>
            <input
              id="task-hours"
              type="number"
              min="0.5"
              step="0.5"
              value={newHours}
              onChange={(e) => setNewHours(Number(e.target.value))}
              className="w-full bg-neutral-950 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-100 rounded p-2.5"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label htmlFor="task-importance" className="block text-[10px] text-neutral-450 font-bold uppercase tracking-wider mb-1">
              Importance
            </label>
            <select
              id="task-importance"
              value={newImportance}
              onChange={(e) => setNewImportance(e.target.value as any)}
              className="w-full bg-neutral-950 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-250 rounded p-2.5"
            >
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          <div>
            <label htmlFor="task-category" className="block text-[10px] text-neutral-450 font-bold uppercase tracking-wider mb-1">
              Category
            </label>
            <select
              id="task-category"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="w-full bg-neutral-950 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-250 rounded p-2.5"
            >
              <option value="Academic">Academic</option>
              <option value="Work">Corporate Work</option>
              <option value="Bills">Bills & Payments</option>
              <option value="Personal">Personal Routine</option>
            </select>
          </div>
        </div>

        <button
          id="btn-add-task-submit"
          type="submit"
          className="w-full flex items-center justify-center gap-1 bg-amber-600 hover:bg-amber-500 text-neutral-955 text-xs font-bold py-2.5 rounded-lg border border-amber-500/20 cursor-pointer shadow-md transition-all uppercase tracking-wider"
        >
          <Plus size={14} className="stroke-[2.5]" />
          <span>Save New Deadline Target</span>
        </button>
      </form>
    </div>
  );
}
