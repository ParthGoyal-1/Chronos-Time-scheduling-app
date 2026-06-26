/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Menu,
  X,
  Info
} from "lucide-react";

import { Task, ProductivityProfile, SubTask, NotificationAlert, CustomTaskReminder, AlertType } from "./types";
import FailurePredictor from "./components/FailurePredictor";
import TaskDecomposer from "./components/TaskDecomposer";
import WhatIfSimulator from "./components/WhatIfSimulator";
import RecoveryPlanner from "./components/RecoveryPlanner";
import WorkspaceSync from "./components/WorkspaceSync";

// Modularized UI Sub-Components
import Header from "./components/Header";
import GuidelinesModal from "./components/GuidelinesModal";
import AddDeadlineForm from "./components/AddDeadlineForm";
import DeadlineRegistry from "./components/DeadlineRegistry";
import TaskDiagnosticCard from "./components/TaskDiagnosticCard";
import ToastDeck from "./components/ToastDeck";

export default function App() {
  // -------------------------------------------------------------
  // Seed initial tasks to represent realistic student bottlenecks
  // -------------------------------------------------------------
  const initialTasks: Task[] = [
    {
      id: "physics-lab",
      title: "Physics Lab 4 Report on Thermodynamics",
      description: "Submit comprehensive findings with accurate graphs, pressure indexes, and thermal expansion datasets.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 20).toISOString().slice(0, 16), // Due in 20 hours
      estimatedHours: 8,
      actualHoursSpent: 1.5,
      category: "Academic",
      importance: "critical",
      subtasks: [
        { id: "p1", title: "Clean data log arrays & compute errors", durationMinutes: 60, completed: true },
        { id: "p2", title: "Plot thermal expand expansion pressure curve", durationMinutes: 90, completed: false },
        { id: "p3", title: "Compose conclusion and audit safety benchmarks", durationMinutes: 120, completed: false },
      ],
      dependencies: [],
      isCompleted: false,
      missed: false,
      calculatedPriorityScore: 92,
      riskScore: 78,
      riskLevel: "high",
      riskReasoning: "With only 20 hours remaining, finishing 6.5 hours of intensive laboratory data plotting triggers timeline compression.",
      alternativePlan: "Request a 24-hour buffer or execute the conclusion draft in your upcoming morning peak window.",
    },
    {
      id: "ml-model",
      title: "Develop ML SVM Image Classifier",
      description: "Fine-tune SVM hyper-parameters, cross-validate datasets, and output confusion report charts.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 72).toISOString().slice(0, 16), // Due in 3 days
      estimatedHours: 12,
      actualHoursSpent: 4,
      category: "Work",
      importance: "high",
      subtasks: [
        { id: "m1", title: "Extract training image directories", durationMinutes: 45, completed: true },
        { id: "m2", title: "Implement baseline model scripts", durationMinutes: 90, completed: true },
        { id: "m3", title: "Cross-validate hyper-parameters", durationMinutes: 180, completed: false },
        { id: "m4", title: "Export confusion matrix documentation", durationMinutes: 60, completed: false },
      ],
      dependencies: [],
      isCompleted: false,
      missed: false,
      calculatedPriorityScore: 72,
      riskScore: 42,
      riskLevel: "medium",
      riskReasoning: "Workload density is acceptable, but delays on mathematical model optimization will escalate risk parameters.",
      alternativePlan: "Execute hyperparameter logs today during peak morning hours to stay ahead of the curve.",
    },
    {
      id: "electricity-bill",
      title: "Pay Commercial Server Infrastructure Invoice",
      description: "Outstanding invoice payment to prevent sudden server disruption for active development.",
      deadline: new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString().slice(0, 16), // Due in 24 hours
      estimatedHours: 0.5,
      actualHoursSpent: 0,
      category: "Bills",
      importance: "critical",
      subtasks: [],
      dependencies: [],
      isCompleted: false,
      missed: false,
      calculatedPriorityScore: 85,
      riskScore: 15,
      riskLevel: "low",
      riskReasoning: "Low direct working time effort, but critical category importance makes simple lapse a threat.",
      alternativePlan: "Pay immediately via secure corporate draft portal.",
    },
    {
      id: "expired-task",
      title: "Draft Secondary UX Pitch Presentation",
      description: "Prepare 5 slides pitching minimal navigation changes to product leads.",
      deadline: new Date(Date.now() - 1000 * 60 * 60 * 4).toISOString().slice(0, 16), // Missed 4 hours ago
      estimatedHours: 4,
      actualHoursSpent: 1,
      category: "Personal",
      importance: "medium",
      subtasks: [],
      dependencies: [],
      isCompleted: false,
      missed: true,
      calculatedPriorityScore: 50,
      riskScore: 100,
      riskLevel: "high",
      riskReasoning: "Deadline expired. Triage plan recommended to alleviate schedule block.",
      alternativePlan: "Leverage recovery planner to re-establish workspace buffer times.",
    },
  ];

  const defaultProfile: ProductivityProfile = {
    weeklyCapacityHours: 35,
    focusPeakHours: "9:00 AM - 11:30 AM",
    struggleCategories: ["Academic writing", "Statistical data logs"],
    completionRateByTimeOfDay: {
      morning: 85,
      afternoon: 65,
      evening: 45,
      night: 30,
    },
    interventionsSucceeded: 4,
  };

  // -------------------------------------------------------------
  // Persistent Local Core States
  // -------------------------------------------------------------
  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem("lastminute_tasks");
    return saved ? JSON.parse(saved) : initialTasks;
  });

  const [profile, setProfile] = useState<ProductivityProfile>(() => {
    const saved = localStorage.getItem("lastminute_profile");
    return saved ? JSON.parse(saved) : defaultProfile;
  });

  const [activeTab, setActiveTab] = useState<"dashboard" | "analytics" | "planner" | "simulator" | "recovery" | "sync">("dashboard");
  const [selectedTaskId, setSelectedTaskId] = useState<string>("");
  const [analyzingWorkload, setAnalyzingWorkload] = useState(false);

  // Sound and Notification systems state
  const [notifications, setNotifications] = useState<NotificationAlert[]>(() => {
    const saved = localStorage.getItem("chronos_notifications");
    return saved ? JSON.parse(saved) : [
      {
        id: "seed-notif-1",
        taskId: "physics-lab",
        taskTitle: "Physics Lab 4 Report on Thermodynamics",
        type: "risk-alert",
        message: "Physics Lab Report has a high strategic failure risk (78%). Review recommended recovery options.",
        timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        read: false
      }
    ];
  });

  const [muted, setMuted] = useState<boolean>(() => {
    return localStorage.getItem("chronos_chimes_muted") === "true";
  });

  const [toasts, setToasts] = useState<{ id: string; message: string; type: AlertType }[]>([]);
  const [showGuidelines, setShowGuidelines] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [themeMode, setThemeMode] = useState<"dark" | "light">(() => {
    return (localStorage.getItem("chronos-theme-mode") as any) || "dark";
  });

  const [browserPermission, setBrowserPermission] = useState<string>(() => {
    return typeof window !== "undefined" && "Notification" in window ? Notification.permission : "default";
  });

  // -------------------------------------------------------------
  // System Synchronization Effects
  // -------------------------------------------------------------
  useEffect(() => {
    localStorage.setItem("lastminute_tasks", JSON.stringify(tasks));
  }, [tasks]);

  useEffect(() => {
    localStorage.setItem("lastminute_profile", JSON.stringify(profile));
  }, [profile]);

  useEffect(() => {
    localStorage.setItem("chronos_chimes_muted", String(muted));
  }, [muted]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme-mode", themeMode);
    localStorage.setItem("chronos-theme-mode", themeMode);
  }, [themeMode]);

  // Run AI analysis on initialize if missing key scoring
  useEffect(() => {
    const hasUnanalyzed = tasks.some((t) => t.riskScore === undefined || t.calculatedPriorityScore === undefined);
    if (hasUnanalyzed) {
      triggerWorkloadAudit(tasks);
    }
  }, []);

  // Hotkey listener: Ctrl+S to trigger global workload audit
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "s") {
        e.preventDefault();
        triggerWorkloadAudit();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [tasks, profile]);

  // Alarm verification check daemon runs every 8 seconds
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const now = new Date().getTime();
      const checkedNotifsStr = sessionStorage.getItem("chronos_triggered_notifs") || "[]";
      let checkedNotifs: string[] = JSON.parse(checkedNotifsStr);
      let updatedNotifsList = [...checkedNotifs];
      let didTrigger = false;

      tasks.forEach((task) => {
        if (task.isCompleted) return;

        const taskDeadlineTime = new Date(task.deadline).getTime();
        const diffMs = taskDeadlineTime - now;

        if (diffMs > 0) {
          // A. 1 Hour Imminent Alert
          const oneHourMs = 1 * 60 * 60 * 1000;
          if (diffMs <= oneHourMs) {
            const key = `1h-deadline-${task.id}`;
            if (!checkedNotifs.includes(key)) {
              triggerNotification(
                `⏰ IMMINENT DEADLINE: "${task.title}" is due tomorrow! (Only 1 hour left)`,
                'deadline-warning',
                task.id,
                task.title
              );
              updatedNotifsList.push(key);
              didTrigger = true;
            }
          }
          // B. 24 Hour Warning
          const twentyFourHoursMs = 24 * 60 * 60 * 1000;
          if (diffMs <= twentyFourHoursMs && diffMs > oneHourMs * 23) {
            const key = `24h-deadline-${task.id}`;
            if (!checkedNotifs.includes(key)) {
              triggerNotification(
                `📅 URGENT TASK WARNING: "${task.title}" is due tomorrow! Plan your peak morning focus windows.`,
                'deadline-warning',
                task.id,
                task.title
              );
              updatedNotifsList.push(key);
              didTrigger = true;
            }
          }

          // C. Custom Task Reminders
          if (task.reminders && task.reminders.length > 0) {
            const updatedReminders = task.reminders.map((rem) => {
              if (rem.triggered) return rem;
              
              const triggerTimeMs = new Date(rem.triggerTime).getTime();
              // If trigger time has elapsed (within 3 minutes window)
              const isDue = now >= triggerTimeMs && (now - triggerTimeMs < 180000); 
              
              if (isDue) {
                triggerNotification(
                  `🔔 REMINDER ALARM: ${rem.message} ("${task.title}")`,
                  'custom-alarm',
                  task.id,
                  task.title
                );
                didTrigger = true;
                return { ...rem, triggered: true };
              }
              return rem;
            });

            const hasChanges = updatedReminders.some((r, i) => r.triggered !== task.reminders?.[i].triggered);
            if (hasChanges) {
              setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, reminders: updatedReminders } : t)));
            }
          }
        } else {
          // Task deadline missed!
          const missedKey = `missed-${task.id}`;
          if (!checkedNotifs.includes(missedKey)) {
            triggerNotification(
              `⚠️ OVERDUE DEADLINE: "${task.title}" has passed its scheduled deadline without completion.`,
              'risk-alert',
              task.id,
              task.title
            );
            updatedNotifsList.push(missedKey);
            didTrigger = true;
          }
        }
      });

      if (didTrigger) {
        sessionStorage.setItem("chronos_triggered_notifs", JSON.stringify(updatedNotifsList));
      }
    }, 8000);

    return () => clearInterval(checkInterval);
  }, [tasks, muted]);

  // -------------------------------------------------------------
  // Chime Frequency Tone Synthesizer
  // -------------------------------------------------------------
  /**
   * Generates a precise frequency tone through the browser's native AudioContext.
   * Utilizes an exponential ramp decay to avoid audio clipping or speaker popping.
   * 
   * @param freq The target frequency of the sound in Hertz (default 440).
   * @param type Waveform type of the oscillator ('sine', 'triangle', etc.).
   * @param duration Tone decay timeline duration in seconds (default 0.2).
   */
  const playFrequencyTone = (freq = 440, type: OscillatorType = "sine", duration = 0.2) => {
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      const ctx = new AudioContextClass();
      const osc = ctx.createOscillator();
      const gainNode = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gainNode.gain.setValueAtTime(0.12, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gainNode);
      gainNode.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      console.warn("Audio Context block or unsupported:", e);
    }
  };

  // -------------------------------------------------------------
  // Core Dispatch Actions & Event Handlers
  // -------------------------------------------------------------
  /**
   * Dispatches a structured alert, increments read indicators, pushes toast items,
   * synthesizes diagnostic audio signals, and updates browser native overlays.
   * 
   * @param message Literal text string showing in alert containers.
   * @param type Priority category specifying visual badges and oscillator sound pitches.
   * @param taskId Unique identifier of associated task context.
   * @param taskTitle Descriptive title of associated task.
   */
  const triggerNotification = (
    message: string, 
    type: AlertType,
    taskId?: string,
    taskTitle?: string
  ) => {
    const newNotif: NotificationAlert = {
      id: `alert-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      taskId,
      taskTitle,
      type,
      message,
      timestamp: new Date().toISOString(),
      read: false
    };

    setNotifications((prev) => {
      const updated = [newNotif, ...prev];
      localStorage.setItem("chronos_notifications", JSON.stringify(updated));
      return updated;
    });

    const toastId = `toast-${Date.now()}`;
    setToasts((prev) => [...prev, { id: toastId, message, type }]);

    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== toastId));
    }, 6000);

    if (!muted) {
      if (type === 'risk-alert' || type === 'deadline-warning') {
        playFrequencyTone(880, 'sine', 0.15);
        setTimeout(() => playFrequencyTone(1109, 'sine', 0.15), 120);
        setTimeout(() => playFrequencyTone(1318, 'sine', 0.3), 240);
      } else if (type === 'custom-alarm') {
        playFrequencyTone(523.25, 'triangle', 0.12);
        setTimeout(() => playFrequencyTone(659.25, 'triangle', 0.12), 100);
        setTimeout(() => playFrequencyTone(783.99, 'triangle', 0.12), 200);
        setTimeout(() => playFrequencyTone(1046.50, 'triangle', 0.25), 300);
      } else {
        playFrequencyTone(660, 'sine', 0.12);
        setTimeout(() => playFrequencyTone(880, 'sine', 0.15), 100);
      }
    }

    if (typeof window !== "undefined" && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification("Chronos Intelligence Alert", { body: message });
      } catch (e) {
        console.warn("Notification error:", e);
      }
    }
  };

  /**
   * Prompts the standard browser navigator for notification permissions.
   */
  const requestNotificationPermission = async () => {
    if (typeof window !== "undefined" && 'Notification' in window) {
      try {
        const result = await Notification.requestPermission();
        setBrowserPermission(result);
        if (result === 'granted') {
          triggerNotification("🔔 Push notifications activated! You can open Chronos in a new tab to bypass sandboxing.", "system");
        }
      } catch (e) {
        console.warn("Failed to request permission", e);
      }
    }
  };

  /**
   * Clears the current notifications list from active state and browser storage.
   */
  const clearAllNotifications = () => {
    setNotifications([]);
    localStorage.removeItem("chronos_notifications");
  };

  /**
   * Iterates through active alert items and toggles read status.
   */
  const markAllAsRead = () => {
    setNotifications((prev) => {
      const updated = prev.map((n) => ({ ...n, read: true }));
      localStorage.setItem("chronos_notifications", JSON.stringify(updated));
      return updated;
    });
  };

  /**
   * Dispatches the active task array along with user capacity profile information
   * to the backend AI analysis engine to evaluate priority scoring and risk ratings.
   * 
   * @param taskList Target task dataset to analyze. Defaults to current application state tasks.
   */
  const triggerWorkloadAudit = async (taskList: Task[] = tasks) => {
    setAnalyzingWorkload(true);
    try {
      const response = await fetch("/api/analyze-tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks: taskList, profile }),
      });
      if (response.ok) {
        const data = await response.json();
        if (data.tasks) {
          setTasks(data.tasks);
        }
      }
    } catch (err) {
      console.error("AI Analysis failed", err);
    } finally {
      setAnalyzingWorkload(false);
    }
  };

  /**
   * Appends a new deadline task item with baseline metadata to the registry collection
   * and subsequently triggers a global background AI audit to update priority scores.
   * 
   * @param taskData Base task payload containing user-submitted parameters.
   */
  const handleAddTask = (taskData: {
    title: string;
    description: string;
    deadline: string;
    estimatedHours: number;
    importance: "critical" | "high" | "medium" | "low";
    category: string;
  }) => {
    const addedTask: Task = {
      id: `task-${Date.now()}`,
      title: taskData.title,
      description: taskData.description,
      deadline: taskData.deadline,
      estimatedHours: taskData.estimatedHours,
      actualHoursSpent: 0,
      category: taskData.category,
      importance: taskData.importance,
      subtasks: [],
      dependencies: [],
      isCompleted: false,
      missed: false,
      calculatedPriorityScore: 50, // default temp score
      riskScore: 50, // default temp score
      riskLevel: "medium",
    };

    const updatedList = [...tasks, addedTask];
    setTasks(updatedList);
    triggerWorkloadAudit(updatedList);
  };

  /**
   * Removes a task from the active application registry.
   * @param id Target unique identifier to remove.
   */
  const handleDeleteTask = (id: string) => {
    const remaining = tasks.filter((t) => t.id !== id);
    setTasks(remaining);
    if (selectedTaskId === id) setSelectedTaskId("");
  };

  /**
   * Reverses task completion flag and sanitizes overdue missed triggers.
   * @param id Target unique identifier to toggle.
   */
  const handleToggleComplete = (id: string) => {
    const updated = tasks.map((t) =>
      t.id === id ? { ...t, isCompleted: !t.isCompleted, missed: !t.isCompleted ? false : t.missed } : t
    );
    setTasks(updated);
  };

  /**
   * Updates subtask structures for a target deadline item.
   * @param taskId Parent unique identifier.
   * @param subtasks Array of granular subtask action steps.
   */
  const handleUpdateSubtasks = (taskId: string, subtasks: SubTask[]) => {
    const updated = tasks.map((t) => (t.id === taskId ? { ...t, subtasks } : t));
    setTasks(updated);
  };

  /**
   * Overwrites a specific task directly with pre-constructed properties.
   * @param updatedTask Next target task object state.
   */
  const handleUpdateTaskDirect = (updatedTask: Task) => {
    setTasks((prev) => prev.map((t) => (t.id === updatedTask.id ? updatedTask : t)));
  };

  /**
   * Purges custom modifications and re-seeds application datasets back to default factory parameters.
   */
  const resetToFactoryDefault = () => {
    setTasks(initialTasks);
    setProfile(defaultProfile);
    setSelectedTaskId("");
    triggerWorkloadAudit(initialTasks);
  };

  // -------------------------------------------------------------
  // Derived View Helpers
  // -------------------------------------------------------------
  const sortedTasks = useMemo(() => {
    return [...tasks].sort((a, b) => {
      if (a.isCompleted && !b.isCompleted) return 1;
      if (!a.isCompleted && b.isCompleted) return -1;
      return (b.calculatedPriorityScore || 0) - (a.calculatedPriorityScore || 0);
    });
  }, [tasks]);

  const selectedTask = useMemo(() => {
    return tasks.find((t) => t.id === selectedTaskId) || sortedTasks[0];
  }, [tasks, selectedTaskId, sortedTasks]);

  return (
    <div id="application-container" className="min-h-screen text-neutral-100 flex flex-col font-sans selection:bg-amber-600/30 select-none">
      
      {/* HEADER SECTION CONTAINER */}
      <Header
        analyzingWorkload={analyzingWorkload}
        triggerWorkloadAudit={triggerWorkloadAudit}
        notifications={notifications}
        muted={muted}
        setMuted={setMuted}
        playFrequencyTone={playFrequencyTone}
        triggerNotification={triggerNotification}
        clearAllNotifications={clearAllNotifications}
        markAllAsRead={markAllAsRead}
        themeMode={themeMode}
        setThemeMode={setThemeMode}
        setShowGuidelines={setShowGuidelines}
        resetToFactoryDefault={resetToFactoryDefault}
        browserPermission={browserPermission}
        requestNotificationPermission={requestNotificationPermission}
      />

      {/* GLOBAL NAVIGATION BAR */}
      <div className="bg-neutral-955 border-b border-neutral-900/60 sticky top-[73px] z-30 shadow-sm select-none">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          {/* Mobile view: Hamburger toggle / active tab selector */}
          <div className="flex md:hidden items-center justify-between py-3 relative">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[10px] uppercase font-bold text-amber-500 tracking-wider font-mono shrink-0">
                View:
              </span>
              <span className="text-xs font-semibold text-neutral-100 font-sans truncate">
                {activeTab === "dashboard" && "Telemetry Dashboard"}
                {activeTab === "analytics" && "Diagnostics & Analytics"}
                {activeTab === "planner" && "Goal Decomposer & Planner"}
                {activeTab === "simulator" && "What-If Sandbox Simulator"}
                {activeTab === "recovery" && "Recovery & Negotiation"}
                {activeTab === "sync" && "Workspace Sync & Sensors"}
              </span>
            </div>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-1.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-450 hover:text-neutral-200 transition-colors focus:outline-none shrink-0"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={15} /> : <Menu size={15} />}
            </button>

            {/* Mobile Dropdown Menu Options */}
            {mobileMenuOpen && (
              <div className="absolute top-[100%] left-0 right-0 mt-1 bg-neutral-950 border border-neutral-850 rounded-xl shadow-2xl p-2 z-50 flex flex-col space-y-1 animate-fadeIn">
                {[
                  { key: "dashboard", label: "Telemetry Dashboard" },
                  { key: "analytics", label: "Diagnostics & Analytics" },
                  { key: "planner", label: "Goal Decomposer & Planner" },
                  { key: "simulator", label: "What-If Sandbox Simulator" },
                  { key: "recovery", label: "Recovery & Negotiation" },
                  { key: "sync", label: "Workspace Sync & Sensors" }
                ].map((item) => (
                  <button
                    key={item.key}
                    onClick={() => {
                      setActiveTab(item.key as any);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs font-mono tracking-wider uppercase rounded-lg transition-all ${
                      activeTab === item.key
                        ? "bg-amber-500/10 text-amber-500 font-bold border border-amber-500/20"
                        : "text-neutral-450 hover:text-neutral-200 hover:bg-neutral-900 border border-transparent"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Desktop view: Standard Horizontal Navigation Tabs */}
          <nav
            className="hidden md:flex items-center gap-1 overflow-x-auto scrollbar-none"
            aria-label="App views navigation"
          >
            {[
              { id: "dashboard", label: "Telemetry Dashboard" },
              { id: "analytics", label: "Diagnostics & Analytics" },
              { id: "planner", label: "Goal Decomposer & Planner" },
              { id: "simulator", label: "What-If Sandbox Simulator" },
              { id: "recovery", label: "Recovery & Negotiation" },
              { id: "sync", label: "Workspace Sync & Sensors" }
            ].map((tab) => (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-4 py-3.5 text-xs font-mono font-bold tracking-wider uppercase border-b-2 cursor-pointer transition-all shrink-0 ${
                  activeTab === tab.id
                    ? "border-amber-500 text-amber-500 bg-amber-500/5 font-bold"
                    : "border-transparent text-neutral-400 hover:text-neutral-200"
                }`}
              >
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* MAIN LAYOUT WRAPPER */}
      <main id="dashboard-master-layout" className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 select-text">
        
        {/* DASHBOARD TAB LAYOUTS */}
        {activeTab === "dashboard" && (
          <>
            <section id="panel-tasks" className="lg:col-span-4 space-y-5 flex flex-col h-full h-min-0">
              <AddDeadlineForm onAddTask={handleAddTask} />
            </section>

            <section id="panel-registry" className="lg:col-span-8 space-y-5 flex flex-col h-full h-min-0">
              <DeadlineRegistry
                sortedTasks={sortedTasks}
                selectedTask={selectedTask}
                onSelectTask={setSelectedTaskId}
                onToggleComplete={handleToggleComplete}
                onDeleteTask={handleDeleteTask}
              />
            </section>
          </>
        )}

        {/* WORKSPACE SECTIONS FOR ACTIVE DIAGNOSTICS & ANALYTICS */}
        {activeTab !== "dashboard" && (
          <section id="panel-workspace-tabs" className="lg:col-span-12 flex flex-col space-y-5 h-full h-min-0">
            
            {activeTab === "analytics" && (
              <>
                {selectedTask ? (
                  <TaskDiagnosticCard
                    selectedTask={selectedTask}
                    tasks={tasks}
                    onUpdateTask={handleUpdateTaskDirect}
                    triggerNotification={triggerNotification}
                    setActiveTab={setActiveTab}
                    setSelectedTaskId={setSelectedTaskId}
                  />
                ) : (
                  <div className="bg-neutral-950/40 border border-neutral-855 border-dashed rounded-xl p-8 text-center select-none flex-1 flex flex-col items-center justify-center space-y-4">
                    <Info size={40} className="text-neutral-700" />
                    <div>
                      <h4 className="text-xs font-mono font-bold text-neutral-400 uppercase tracking-widest mb-1">
                        No Target deadline selected
                      </h4>
                      <p className="text-[11px] text-neutral-550 max-w-sm mx-auto leading-relaxed">
                        Select a deadline from the dropdown below to view detailed predictive diagnostics, alarms, and strategic analysis.
                      </p>
                    </div>
                    {tasks.length > 0 && (
                      <div className="w-full max-w-xs">
                        <select
                          id="analytics-fallback-task-picker"
                          value={selectedTaskId || ""}
                          onChange={(e) => setSelectedTaskId(e.target.value)}
                          className="w-full bg-neutral-950 border border-neutral-800 text-xs text-neutral-250 rounded-lg p-2.5 font-sans focus:outline-none focus:ring-1 focus:ring-amber-500 cursor-pointer"
                        >
                          <option value="" disabled>-- Choose a commitment --</option>
                          {tasks.map((t) => (
                            <option key={t.id} value={t.id}>
                              {t.title} ({t.category})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                )}

                <div className="space-y-5 animate-fadeIn">
                  <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-wider block mb-1">
                        Telemetry Diagnostics & Analytics
                      </span>
                      <h2 className="text-sm font-bold text-neutral-100 font-sans">
                        Chronos Central Risk Intelligence
                      </h2>
                      <p className="text-xs text-neutral-350 mt-1 leading-relaxed font-sans">
                        Monitor average timeline collision risk, weekly workload capacity, peak cognitive bounds, and procrastination traits.
                      </p>
                    </div>
                  </div>

                  <FailurePredictor tasks={tasks} profile={profile} onChangeProfile={setProfile} />
                </div>
              </>
            )}

            {/* GOAL DECOMPOSER & PLANNER */}
            {activeTab === "planner" && (
              <div className="space-y-4 animate-fadeIn">
                <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-wider block mb-1">
                      Goal Decomposer & Planner
                    </span>
                    <h2 className="text-sm font-bold text-neutral-100 font-sans">
                      AI Task Decomposer
                    </h2>
                    <p className="text-xs text-neutral-350 mt-1 leading-relaxed font-sans">
                      Decompose complex, overwhelming commitments into structured daily focus blocks.
                    </p>
                  </div>
                  <div className="shrink-0 min-w-[240px]">
                    <label htmlFor="planner-task-picker" className="block text-[10px] text-neutral-450 font-bold uppercase tracking-wider mb-1.5 font-mono">
                      Select Target Deadline
                    </label>
                    <select
                      id="planner-task-picker"
                      value={selectedTaskId}
                      onChange={(e) => setSelectedTaskId(e.target.value)}
                      className="w-full bg-neutral-955 border border-neutral-800 text-xs text-neutral-200 rounded-lg p-2.5 font-sans focus:outline-none focus:ring-1 focus:ring-amber-500"
                    >
                      <option value="" disabled>-- Choose a commitment to decompose --</option>
                      {tasks.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title} ({t.category})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {selectedTask ? (
                  <TaskDecomposer task={selectedTask} onUpdateSubtasks={handleUpdateSubtasks} />
                ) : (
                  <div className="p-12 bg-neutral-950 border border-neutral-850 border-dashed rounded-xl text-center">
                    <p className="text-xs text-neutral-450 mb-3">Please select a target deadline from the selector above to decompose your complex commitments.</p>
                  </div>
                )}
              </div>
            )}

            {/* WHAT-IF SIMULATOR SANDBOX */}
            {activeTab === "simulator" && (
              <div className="animate-fadeIn">
                <WhatIfSimulator 
                  tasks={tasks} 
                  selectedTaskId={selectedTaskId}
                  onSelectTaskId={setSelectedTaskId}
                />
              </div>
            )}

            {/* RECOVERY & NEGOTIATION */}
            {activeTab === "recovery" && (
              <div className="animate-fadeIn">
                <RecoveryPlanner 
                  tasks={tasks} 
                  selectedTaskId={selectedTaskId}
                  onSelectTaskId={setSelectedTaskId}
                />
              </div>
            )}

            {/* WORKSPACE SYNC & CONTEXT SENSORS */}
            {activeTab === "sync" && (
              <div className="animate-fadeIn">
                <WorkspaceSync 
                  tasks={tasks} 
                  profile={profile} 
                  onChangeProfile={setProfile}
                  onAddNotification={(msg, type) => triggerNotification(msg, type as any)}
                  themeMode={themeMode}
                />
              </div>
            )}
          </section>
        )}
      </main>

      {/* FOOTER */}
      <footer
        id="app-humble-footer"
        className="bg-neutral-950 border-t border-neutral-900 py-3.5 text-center text-[10px] text-neutral-600 font-mono select-none mt-auto"
      >
        <p>&copy; {new Date().getFullYear()} Chronos &bull; A central intelligence connecting tasks, deadlines, goals, and schedules.</p>
      </footer>

      {/* ALERTS POPUP DECK */}
      <ToastDeck toasts={toasts} onDismissToast={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))} />

      {/* TUTORIAL & MANUAL MODAL */}
      <GuidelinesModal showGuidelines={showGuidelines} setShowGuidelines={setShowGuidelines} />

    </div>
  );
}
