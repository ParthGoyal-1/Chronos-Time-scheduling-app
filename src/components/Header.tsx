/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import {
  Clock,
  Sparkles,
  Bell,
  BellRing,
  VolumeX,
  Volume2,
  Settings,
  Sun,
  Moon,
  HelpCircle,
  Undo,
  CheckCircle,
  X
} from "lucide-react";
import { NotificationAlert, AlertType } from "../types";

/**
 * Properties accepted by the Header component.
 */
interface HeaderProps {
  /** Indicates whether the backend Gemini analysis is currently running */
  analyzingWorkload: boolean;
  /** Trigger callback to invoke a background AI schedule risk calculation */
  triggerWorkloadAudit: () => Promise<void>;
  /** Array of alert logs displaying in the alarm hub drawer */
  notifications: NotificationAlert[];
  /** Flag toggling app audio oscillators */
  muted: boolean;
  /** Callback triggered to mute/unmute alarm tones */
  setMuted: (m: boolean) => void;
  /** Plays custom synth tones to test chime notifications */
  playFrequencyTone: (freq?: number, type?: OscillatorType, duration?: number) => void;
  /** Dispatches a new dynamic UI notification alert */
  triggerNotification: (msg: string, type: AlertType) => void;
  /** Resets notification collection */
  clearAllNotifications: () => void;
  /** Marks all alerts as read on opening drawer */
  markAllAsRead: () => void;
  /** Theme mode identifier */
  themeMode: "dark" | "light";
  /** Callback triggered to switch light and dark modes */
  setThemeMode: (t: "dark" | "light") => void;
  /** Sets tutorial guideline manual visibility */
  setShowGuidelines: (s: boolean) => void;
  /** Callback to restore simulated environment variables to factory settings */
  resetToFactoryDefault: () => void;
  /** Direct feedback status of browser native push permissions */
  browserPermission: string;
  /** Solicits system push authorization from user */
  requestNotificationPermission: () => Promise<void>;
}

/**
 * Header Component
 * Manages the application navigation header, real-time audio alarm test utilities, 
 * notification counts, color duality themes, and central manual control parameters.
 * 
 * @param props Component parameters matching the HeaderProps interface.
 */
export default function Header({
  analyzingWorkload,
  triggerWorkloadAudit,
  notifications,
  muted,
  setMuted,
  playFrequencyTone,
  triggerNotification,
  clearAllNotifications,
  markAllAsRead,
  themeMode,
  setThemeMode,
  setShowGuidelines,
  resetToFactoryDefault,
  browserPermission,
  requestNotificationPermission,
}: HeaderProps) {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showSettingsDropdown, setShowSettingsDropdown] = useState(false);

  const unreadCount = useMemo(() => {
    return notifications.filter((n) => !n.read).length;
  }, [notifications]);

  return (
    <header
      id="app-navigation-header"
      className="bg-neutral-950 border-b border-neutral-900 px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 sticky top-0 z-40 shadow-md shadow-black/40"
    >
      <div className="flex items-center gap-3">
        <div className="bg-gradient-to-tr from-amber-600 to-orange-600 p-2.5 rounded-xl text-neutral-950 shadow-lg shadow-orange-900/10">
          <Clock size={22} className="stroke-[2.5]" aria-hidden="true" />
        </div>
        <div>
          <h1 className="text-base font-bold font-mono tracking-tight text-neutral-55 flex items-center gap-2">
            CHRONOS
            <span className="text-[10px] uppercase font-bold bg-amber-500/10 text-amber-500 border border-amber-500/20 px-1.5 py-0.5 rounded font-sans leading-none tracking-wider">
              CENTRAL INTELLIGENCE
            </span>
          </h1>
          <p className="text-[11px] text-neutral-350 font-sans tracking-wide">
            A central intelligence connecting tasks, deadlines, goals, and schedules.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          id="btn-trigger-audit"
          onClick={() => triggerWorkloadAudit()}
          disabled={analyzingWorkload}
          className="flex items-center gap-2 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-500 hover:to-orange-500 disabled:from-neutral-850 disabled:to-neutral-850 disabled:text-neutral-600 text-neutral-950 font-sans text-xs font-bold px-4 py-2.5 rounded-lg shadow-lg cursor-pointer transition-all uppercase tracking-wider"
          aria-busy={analyzingWorkload}
        >
          {analyzingWorkload ? (
            <>
              <svg className="animate-spin h-3.5 w-3.5 text-neutral-950" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
              </svg>
              <span>Auditing Timeline...</span>
            </>
          ) : (
            <>
              <Sparkles size={14} />
              <span>Run Timeline Telemetry (Ctrl+S)</span>
            </>
          )}
        </button>

        {/* Notifications & Dynamic Alarm Dropdown Panel */}
        <div className="relative">
          <button
            id="btn-notifications-hub"
            onClick={() => {
              setShowNotifDropdown(!showNotifDropdown);
              if (!showNotifDropdown) {
                markAllAsRead();
              }
            }}
            className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-850 text-neutral-400 hover:text-neutral-50 hover:border-amber-500/40 transition-all flex items-center gap-1.5 relative cursor-pointer"
            title="Open alerts & chime notifications center"
            aria-label="Notification hub"
          >
            {unreadCount > 0 ? (
              <BellRing size={14} className="text-amber-500 animate-pulse" />
            ) : (
              <Bell size={14} />
            )}
            <span className="hidden md:inline text-xs font-mono tracking-wider">Alerts</span>
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-neutral-50 text-[9px] font-mono font-bold w-4 h-4 rounded-full flex items-center justify-center animate-bounce shadow">
                {unreadCount}
              </span>
            )}
          </button>

          {showNotifDropdown && (
            <>
              <div 
                className="fixed inset-0 z-40 cursor-default" 
                onClick={() => setShowNotifDropdown(false)} 
              />
              <div 
                id="notifications-hover-deck"
                className="fixed md:absolute left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-0 top-36 md:top-auto mt-2 w-[calc(100vw-2rem)] md:w-96 max-w-sm md:max-w-none bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl z-50 p-3 sm:p-4 space-y-3 select-text animate-fadeIn font-sans"
              >
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Bell size={12} className="text-amber-500" />
                    <h3 className="text-[11px] sm:text-xs font-mono font-bold text-neutral-200 uppercase tracking-widest">
                      Chronos Alerts Drawer
                    </h3>
                  </div>
                  <button 
                    onClick={clearAllNotifications}
                    className="text-[9px] sm:text-[10px] uppercase font-bold text-neutral-500 hover:text-red-400 font-mono tracking-wider transition-colors cursor-pointer"
                  >
                    Clear All
                  </button>
                </div>

                {/* Quick Audio & Permission settings dashboard */}
                <div className="bg-neutral-950 p-2 rounded-lg border border-neutral-850 grid grid-cols-2 gap-1.5 text-[9px] sm:text-[10px] font-mono">
                  <button
                    onClick={() => setMuted(!muted)}
                    className="flex items-center justify-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-neutral-100 transition-colors cursor-pointer"
                  >
                    {muted ? (
                      <>
                        <VolumeX size={10} className="text-red-400" />
                        <span>Unmute Audio</span>
                      </>
                    ) : (
                      <>
                        <Volume2 size={10} className="text-emerald-400" />
                        <span>Mute Audio</span>
                      </>
                    )}
                  </button>

                  <button
                    onClick={() => playFrequencyTone(523.25, 'triangle', 0.25)}
                    className="flex items-center justify-center gap-1 sm:gap-1.5 p-1 sm:p-1.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-300 hover:text-neutral-100 transition-colors cursor-pointer"
                  >
                    <Sparkles size={10} className="text-amber-500" />
                    <span>Test Alert Audio</span>
                  </button>

                  {browserPermission !== "granted" && (
                    <button
                      onClick={requestNotificationPermission}
                      className="col-span-2 flex items-center justify-center gap-1.5 p-1.5 rounded bg-amber-600/10 border border-amber-500/20 text-amber-500 hover:bg-amber-600/25 transition-colors text-[8px] sm:text-[9px] uppercase font-bold cursor-pointer"
                    >
                      Enable Browser Native Push Alerts
                    </button>
                  )}
                </div>

                {/* Notification Logs List */}
                <div className="max-h-56 sm:max-h-64 overflow-y-auto space-y-1.5 pr-0.5 custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="text-center py-5">
                      <CheckCircle size={20} className="text-emerald-500/40 mx-auto mb-1.5" />
                      <p className="text-[10px] sm:text-[11px] text-neutral-500">System baseline silent. No active alarms.</p>
                    </div>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif.id}
                        className={`p-2 rounded-lg border text-[11px] sm:text-xs relative ${
                          notif.read ? "bg-neutral-900/40 border-neutral-850" : "bg-neutral-955 border-amber-500/10 shadow-sm"
                        }`}
                      >
                        <div className="flex items-center gap-1.5 mb-1 select-none">
                          {notif.type === 'risk-alert' ? (
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500 shrink-0" />
                          ) : notif.type === 'deadline-warning' ? (
                              <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0" />
                          ) : notif.type === 'custom-alarm' ? (
                              <span className="w-1.5 h-1.5 rounded-full bg-teal-500 shrink-0" />
                          ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-neutral-500 shrink-0" />
                          )}
                          <span className="text-[8px] sm:text-[9px] font-mono text-neutral-500">
                            {new Date(notif.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                          </span>
                          {notif.taskTitle && (
                            <span className="text-[8px] sm:text-[9px] font-mono font-bold bg-neutral-950 px-1 py-0.5 rounded border border-neutral-850 truncate max-w-[100px] ml-auto">
                              {notif.taskTitle}
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] sm:text-[11px] leading-relaxed text-neutral-350 font-sans">
                          {notif.message}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Settings & Utilities Dropdown */}
        <div className="relative">
          <button
            id="btn-settings-hub"
            onClick={() => setShowSettingsDropdown(!showSettingsDropdown)}
            className="p-2.5 rounded-lg bg-neutral-900 border border-neutral-850 text-neutral-400 hover:text-neutral-50 hover:border-amber-500/40 transition-all flex items-center gap-1.5 relative cursor-pointer"
            title="Configure app settings, guide, and reset options"
            aria-label="Settings hub"
          >
            <Settings size={14} className={showSettingsDropdown ? "text-amber-500" : ""} />
            <span className="hidden md:inline text-xs font-mono tracking-wider uppercase font-semibold">
              Settings
            </span>
          </button>

          {showSettingsDropdown && (
            <>
              {/* Click-away backdrop */}
              <div 
                className="fixed inset-0 z-40" 
                onClick={() => setShowSettingsDropdown(false)} 
              />
              
              {/* Dropdown panel */}
              <div 
                id="settings-dropdown-panel"
                className="fixed md:absolute left-1/2 -translate-x-1/2 md:translate-x-0 md:left-auto md:right-0 top-36 md:top-auto mt-2 w-[calc(100vw-2rem)] md:w-64 max-w-sm md:max-w-none bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl z-50 p-3 sm:p-4 space-y-2.5 select-text animate-fadeIn font-sans"
              >
                <div className="flex items-center justify-between border-b border-neutral-800 pb-2">
                  <div className="flex items-center gap-1.5">
                    <Settings size={12} className="text-amber-500" />
                    <h3 className="text-[11px] sm:text-xs font-mono font-bold text-neutral-200 uppercase tracking-widest">
                      Workspace Configuration
                    </h3>
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  {/* Toggle Theme Option */}
                  <button
                    id="theme-mode-duality-btn"
                    onClick={() => {
                      setThemeMode(themeMode === "dark" ? "light" : "dark");
                      setShowSettingsDropdown(false);
                    }}
                    className="w-full text-left p-2 rounded-lg bg-neutral-950 border border-neutral-850 text-neutral-300 hover:text-neutral-100 hover:border-amber-500/30 transition-all flex items-center gap-2.5 cursor-pointer text-xs font-mono"
                  >
                    {themeMode === "dark" ? <Sun size={14} className="text-amber-500 shrink-0" /> : <Moon size={14} className="text-amber-500 shrink-0" />}
                    <div className="flex flex-col text-left">
                      <span className="font-bold">Duality Theme</span>
                      <span className="text-[9px] text-neutral-500">
                        {themeMode === "dark" ? "Switch to Chamomile Light" : "Switch to Cozy Charcoal Dark"}
                      </span>
                    </div>
                  </button>

                  {/* App Guidelines Option */}
                  <button
                    id="btn-app-guidelines"
                    onClick={() => {
                      setShowGuidelines(true);
                      setShowSettingsDropdown(false);
                    }}
                    className="w-full text-left p-2 rounded-lg bg-neutral-950 border border-neutral-850 text-neutral-300 hover:text-neutral-100 hover:border-amber-500/30 transition-all flex items-center gap-2.5 cursor-pointer text-xs font-mono"
                  >
                    <HelpCircle size={14} className="text-amber-500 shrink-0" />
                    <div className="flex flex-col text-left">
                      <span className="font-bold">Guidelines Manual</span>
                      <span className="text-[9px] text-neutral-500">View features tutorial & usage tips</span>
                    </div>
                  </button>

                  {/* Factory Reset Option */}
                  <button
                    id="btn-factory-reset"
                    onClick={() => {
                      resetToFactoryDefault();
                      setShowSettingsDropdown(false);
                    }}
                    className="w-full text-left p-2 rounded-lg bg-neutral-950 border border-neutral-850 text-neutral-300 hover:text-red-400 hover:border-red-500/30 transition-all flex items-center gap-2.5 cursor-pointer text-xs font-mono"
                  >
                    <Undo size={14} className="text-red-400 shrink-0" />
                    <div className="flex flex-col text-left">
                      <span className="font-bold text-red-400">Re-Factory Reset</span>
                      <span className="text-[9px] text-neutral-500">Restore simulated sandbox state</span>
                    </div>
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
