/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { ShieldAlert, AlertTriangle, Bell, Trash2 } from "lucide-react";
import { AlertType } from "../types";

/**
 * Metadata defining a single transient notification toast.
 */
interface ToastItem {
  /** Unique id for element indexing */
  id: string;
  /** Direct string message displayed in card */
  message: string;
  /** Alert priority classification */
  type: AlertType;
}

/**
 * Properties accepted by the ToastDeck component.
 */
interface ToastDeckProps {
  /** Array of active toasts rendering in the portal deck */
  toasts: ToastItem[];
  /** Callback triggered to dismiss/close a toast */
  onDismissToast: (id: string) => void;
}

/**
 * ToastDeck Component
 * Implements a bottom-right floating deck manager that displays transient
 * push alerts, system warnings, and sensory timer completion signals with entry animations.
 * 
 * @param props Component parameters matching the ToastDeckProps interface.
 */
export default function ToastDeck({ toasts, onDismissToast }: ToastDeckProps) {
  return (
    <div 
      id="toast-alerts-deck" 
      className="fixed bottom-6 right-6 z-50 flex flex-col space-y-2 pointer-events-none max-w-sm w-full font-sans"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className="pointer-events-auto bg-neutral-900 border border-neutral-800 rounded-xl p-4 shadow-2xl flex items-start gap-3 border-l-4 border-l-amber-500 animate-slideIn select-text"
        >
          <div className="p-1 rounded bg-neutral-955 border border-neutral-850 text-amber-500 shrink-0">
            {toast.type === 'risk-alert' ? (
              <ShieldAlert size={14} className="text-red-500 animate-bounce" />
            ) : toast.type === 'deadline-warning' ? (
              <AlertTriangle size={14} className="text-amber-500 animate-pulse" />
            ) : (
              <Bell size={14} />
            )}
          </div>
          <div className="flex-1 space-y-0.5">
            <span className="text-[9px] uppercase font-bold font-mono text-neutral-450 block tracking-wider">CHRONOS REMINDER ALERT</span>
            <p className="text-xs text-neutral-150 font-sans leading-relaxed">
              {toast.message}
            </p>
          </div>
          <button
            onClick={() => onDismissToast(toast.id)}
            className="text-neutral-500 hover:text-neutral-200 cursor-pointer p-0.5"
            aria-label="Dismiss alarm alert toast"
          >
            <Trash2 size={12} />
          </button>
        </div>
      ))}
    </div>
  );
}
