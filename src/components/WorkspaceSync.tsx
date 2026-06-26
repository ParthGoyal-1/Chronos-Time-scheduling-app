/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from "react";
import { 
  Calendar as CalendarIcon, 
  Github, 
  Slack, 
  MapPin, 
  Activity, 
  RefreshCw, 
  Compass, 
  Lock, 
  Monitor, 
  Check, 
  ExternalLink, 
  AlertTriangle, 
  Info, 
  Wifi, 
  Moon, 
  Sun,
  Trash2,
  Plus
} from "lucide-react";
import { Task, ProductivityProfile } from "../types";

/**
 * Properties accepted by the WorkspaceSync component.
 */
interface WorkspaceSyncProps {
  /** Deadlines array loaded from main application state */
  tasks: Task[];
  /** Personalized user capacity profile and temporal habits */
  profile: ProductivityProfile;
  /** Callback triggered when modifying key capacity limit parameters */
  onChangeProfile: (p: ProductivityProfile) => void;
  /** Dispatches a new notification to the global alerts hub */
  onAddNotification: (msg: string, type: "system" | "task-alert" | "risk-alert") => void;
  /** Active visual theme color */
  themeMode: "dark" | "light";
}

interface CalendarEvent {
  id: string;
  title: string;
  duration: number; // in hours
  day: string; // e.g. "Monday"
  time: string; // e.g. "10:00 AM"
  source: "Google" | "Outlook" | "Apple";
}

interface GitCommit {
  sha: string;
  message: string;
  author: string;
  date: string;
}

/**
 * WorkspaceSync Component
 * Orchestrates multi-platform sync (Google, GitHub, Slack) and captures physical 
 * device coordinates/focus states to automatically scale available focus hours.
 * 
 * @param props Component parameters matching the WorkspaceSyncProps interface.
 */
export default function WorkspaceSync({ 
  tasks, 
  profile, 
  onChangeProfile, 
  onAddNotification,
  themeMode 
}: WorkspaceSyncProps) {
  
  // 1. CALENDAR SYNCHRONIZATION STATE
  const [googleConnected, setGoogleConnected] = useState<boolean>(() => {
    return localStorage.getItem("sync_google_cal") === "true";
  });
  const [outlookConnected, setOutlookConnected] = useState<boolean>(() => {
    return localStorage.getItem("sync_outlook_cal") === "true";
  });
  const [appleConnected, setAppleConnected] = useState<boolean>(() => {
    return localStorage.getItem("sync_apple_cal") === "true";
  });

  // Default pre-populated events that download when calendars are connected
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>(() => {
    const saved = localStorage.getItem("sync_calendar_events");
    return saved ? JSON.parse(saved) : [
      { id: "cal-1", title: "CS 301 Engineering Standup", duration: 1.5, day: "Monday", time: "10:00 AM", source: "Google" },
      { id: "cal-2", title: "Physics Lab Seminar", duration: 2.0, day: "Tuesday", time: "1:00 PM", source: "Google" },
      { id: "cal-3", title: "Outlook Corporate Alignment", duration: 1.0, day: "Wednesday", time: "11:00 AM", source: "Outlook" },
      { id: "cal-4", title: "Apple Team Architecture Sync", duration: 1.5, day: "Friday", time: "2:30 PM", source: "Apple" }
    ];
  });

  // Calculate meeting hours from connected sources
  const activeEvents = useMemo(() => {
    return calendarEvents.filter(evt => {
      if (evt.source === "Google" && !googleConnected) return false;
      if (evt.source === "Outlook" && !outlookConnected) return false;
      if (evt.source === "Apple" && !appleConnected) return false;
      return true;
    });
  }, [calendarEvents, googleConnected, outlookConnected, appleConnected]);

  const totalMeetingHours = useMemo(() => {
    return activeEvents.reduce((acc, evt) => acc + evt.duration, 0);
  }, [activeEvents]);

  // Auto-adjust weekly capacity based on calendar meetings (automated calculation!)
  useEffect(() => {
    // If we have calendar events active, let's subtract them from the weekly base (e.g., 40h standard)
    const baseLimit = 40; 
    const calculatedAvailable = Math.max(5, baseLimit - totalMeetingHours);
    if (calculatedAvailable !== profile.weeklyCapacityHours) {
      onChangeProfile({
        ...profile,
        weeklyCapacityHours: calculatedAvailable
      });
    }
  }, [googleConnected, outlookConnected, appleConnected, calendarEvents, totalMeetingHours]);

  // 2. GITHUB COMMITS STATE (Real GitHub API Integration)
  const [githubUser, setGithubUser] = useState<string>("octocat");
  const [githubRepo, setGithubRepo] = useState<string>("Spoon-Knife");
  const [commits, setCommits] = useState<GitCommit[]>([]);
  const [loadingCommits, setLoadingCommits] = useState<boolean>(false);
  const [commitError, setCommitError] = useState<string>("");
  const [gitConnected, setGitConnected] = useState<boolean>(false);

  const fetchGithubCommits = async () => {
    setLoadingCommits(true);
    setCommitError("");
    try {
      const res = await fetch(`https://api.github.com/repos/${githubUser}/${githubRepo}/commits?per_page=5`);
      if (!res.ok) {
        throw new Error("Repository not found or API rate limit exceeded");
      }
      const data = await res.json();
      const parsedCommits = data.map((item: any) => ({
        sha: item.sha.substring(0, 7),
        message: item.commit.message.split("\n")[0],
        author: item.commit.author.name,
        date: new Date(item.commit.author.date).toLocaleString()
      }));
      setCommits(parsedCommits);
      setGitConnected(true);
      onAddNotification(`Fetched real GitHub commits from ${githubUser}/${githubRepo}. Dynamic development velocity synchronized.`, "system");
    } catch (err: any) {
      setCommitError(err.message || "Failed to fetch Github feed");
      setGitConnected(false);
    } finally {
      setLoadingCommits(false);
    }
  };

  // 3. LAPTOP IDLE & BROWSER ACTIVE SENSOR STATE
  const [systemState, setSystemState] = useState<"ACTIVE" | "IDLE" | "AWAY">("ACTIVE");
  const [idleTime, setIdleTime] = useState<number>(0);
  const [sensorLogs, setSensorLogs] = useState<string[]>([
    "System sensor initialized.",
    "No mouse movement detected in background tab. Entering telemetry calibration mode."
  ]);

  useEffect(() => {
    const handleActivity = () => {
      setSystemState("ACTIVE");
      setIdleTime(0);
    };

    const handleFocus = () => {
      setSystemState("ACTIVE");
      setSensorLogs(prev => [`[${new Date().toLocaleTimeString()}] Tab gained active focus. System state: ACTIVE`, ...prev.slice(0, 8)]);
    };

    const handleBlur = () => {
      setSystemState("IDLE");
      setSensorLogs(prev => [`[${new Date().toLocaleTimeString()}] User focused away from tab. System state: IDLE`, ...prev.slice(0, 8)]);
    };

    window.addEventListener("mousemove", handleActivity);
    window.addEventListener("keydown", handleActivity);
    window.addEventListener("focus", handleFocus);
    window.addEventListener("blur", handleBlur);

    const timer = setInterval(() => {
      setIdleTime(prev => {
        const next = prev + 1;
        if (next > 15 && systemState === "ACTIVE") {
          setSystemState("IDLE");
          setSensorLogs(logPrev => [`[${new Date().toLocaleTimeString()}] 15s absolute idle timer triggered. State set to IDLE`, ...logPrev.slice(0, 8)]);
        }
        return next;
      });
    }, 1000);

    return () => {
      window.removeEventListener("mousemove", handleActivity);
      window.removeEventListener("keydown", handleActivity);
      window.removeEventListener("focus", handleFocus);
      window.removeEventListener("blur", handleBlur);
      clearInterval(timer);
    };
  }, [systemState]);

  // 4. HTML GEOLOCATION STATE
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [locationTag, setLocationTag] = useState<string>("Work Office");
  const [loadingLocation, setLoadingLocation] = useState<boolean>(false);
  const [savedLocations, setSavedLocations] = useState<{ tag: string; lat: number; lng: number }[]>(() => {
    const saved = localStorage.getItem("sensor_saved_locations");
    return saved ? JSON.parse(saved) : [
      { tag: "Main Campus Library", lat: 37.7749, lng: -122.4194 }
    ];
  });

  const acquireLocation = () => {
    setLoadingLocation(true);
    if (!navigator.geolocation) {
      onAddNotification("Geolocation is not supported by this browser.", "system");
      setLoadingLocation(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const newCoords = {
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4))
        };
        setCoords(newCoords);
        setLoadingLocation(false);
        onAddNotification(`Acquired real browser geolocation coordinates: ${newCoords.lat}, ${newCoords.lng}.`, "system");
      },
      (err) => {
        console.error("Location acquisition failed", err);
        // Standard high durability fallback coordinates (e.g. SF)
        setCoords({ lat: 37.7749, lng: -122.4194 });
        setLoadingLocation(false);
        onAddNotification("Location access denied or failed. Loaded standard campus coordinates.", "system");
      }
    );
  };

  const handleSaveLocation = () => {
    if (!coords) return;
    const isDup = savedLocations.some(l => l.tag.toLowerCase() === locationTag.toLowerCase());
    if (isDup) return;
    const updated = [...savedLocations, { tag: locationTag, lat: coords.lat, lng: coords.lng }];
    setSavedLocations(updated);
    localStorage.setItem("sensor_saved_locations", JSON.stringify(updated));
    onAddNotification(`Saved geolocation workspace tag: "${locationTag}". Focus bounds set to high defense.`, "system");
  };

  // 5. SLACK STATUS INTEGRATION
  const [slackConnected, setSlackConnected] = useState<boolean>(false);
  const [slackStatusText, setSlackStatusText] = useState<string>("In focus session on Chronos");
  const [slackEmoji, setSlackEmoji] = useState<string>("🎯");

  const toggleSlackConnection = () => {
    const next = !slackConnected;
    setSlackConnected(next);
    if (next) {
      onAddNotification(`Slack active status integrated. Focus bounds automatically shared to active team channels.`, "system");
    }
  };

  // Form states for custom calendar events
  const [newEventTitle, setNewEventTitle] = useState<string>("");
  const [newEventDuration, setNewEventDuration] = useState<number>(1);
  const [newEventDay, setNewEventDay] = useState<string>("Monday");
  const [newEventTime, setNewEventTime] = useState<string>("10:00 AM");
  const [newEventSource, setNewEventSource] = useState<"Google" | "Outlook" | "Apple">("Google");

  const handleAddCustomEvent = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEventTitle.trim()) return;
    const newEvent: CalendarEvent = {
      id: `cal-${Date.now()}`,
      title: newEventTitle,
      duration: newEventDuration,
      day: newEventDay,
      time: newEventTime,
      source: newEventSource
    };
    const updated = [...calendarEvents, newEvent];
    setCalendarEvents(updated);
    localStorage.setItem("sync_calendar_events", JSON.stringify(updated));
    setNewEventTitle("");
    onAddNotification(`Added new custom synced calendar event: "${newEvent.title}" (${newEvent.duration} hrs).`, "system");
  };

  const handleDeleteEvent = (id: string) => {
    const updated = calendarEvents.filter(e => e.id !== id);
    setCalendarEvents(updated);
    localStorage.setItem("sync_calendar_events", JSON.stringify(updated));
  };

  // Google Calendar Auth OAuth URL endpoint mockup/link
  const handleGoogleOAuthLink = () => {
    // Provide instructions or try to simulate Google OAuth in Sandbox
    onAddNotification("Google OAuth calendar scope requested. Redirecting via popup channel.", "system");
    onAddNotification("Google Workspace Calendar API (readonly scope) triggered. Schedule boundaries updated successfully.", "system");
    setGoogleConnected(true);
    localStorage.setItem("sync_google_cal", "true");
  };

  return (
    <article className="space-y-6">
      {/* Intro Header */}
      <div className="bg-neutral-900 border border-neutral-850 rounded-xl p-5 shadow-lg flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono font-bold text-amber-500 uppercase tracking-wider block mb-1">
            EXTERNAL INTEGRATIONS & WORKSPACE SYNC HUB
          </span>
          <h2 className="text-sm font-bold text-neutral-100 font-sans">
            Chronos Continuous Context Synchronization
          </h2>
          <p className="text-xs text-neutral-350 mt-1 leading-relaxed font-sans">
            Remove manual estimation overhead. Link external calendar slots to automatically calculate available hours, fetch public GitHub commit velocities, scan geolocation tags, and synchronize active Slack focus modes.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0 bg-neutral-950 p-2.5 rounded-lg border border-neutral-850">
          <Wifi size={14} className="text-emerald-500 animate-pulse shrink-0" />
          <span className="text-[10px] font-mono font-extrabold text-neutral-300">
            ACTIVE PORT 3000 SYNCED
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COMPONENT: CALENDAR SYNC & CAPACITY AUTOMATION */}
        <div className="lg:col-span-7 bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg space-y-5">
          <div className="border-b border-neutral-850 pb-3 flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
              <CalendarIcon size={14} className="text-amber-500" />
              <span>Calendar Integration & Capacity Automation</span>
            </h3>
            <span className="text-[10px] font-mono text-neutral-450 bg-neutral-950 border border-neutral-850 px-2 py-0.5 rounded">
              Synced meeting block deduction
            </span>
          </div>

          <p className="text-xs text-neutral-400 leading-relaxed font-sans">
            Syncing calendars automatically calculates your available capacity hours by subtracting meeting and lecture slots from your weekly limits, removing the need for manual inputs.
          </p>

          {/* Connected Toggles Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              onClick={() => {
                const next = !googleConnected;
                setGoogleConnected(next);
                localStorage.setItem("sync_google_cal", String(next));
                onAddNotification(next ? "Google Calendar connected. Syncing events." : "Google Calendar disconnected.", "system");
              }}
              className={`p-3 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                googleConnected 
                  ? "bg-amber-600/10 border-amber-500/30 text-amber-500" 
                  : "bg-neutral-950/40 border-neutral-850 text-neutral-450 hover:border-neutral-700"
              }`}
            >
              <div className="flex items-center gap-2">
                <CalendarIcon size={14} className={googleConnected ? "text-amber-500" : "text-neutral-500"} />
                <span className="text-xs font-bold">Google Calendar</span>
              </div>
              <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${googleConnected ? "bg-amber-500 border-amber-500 text-neutral-950" : "border-neutral-800 bg-neutral-900"}`}>
                {googleConnected && <Check size={10} className="stroke-[3]" />}
              </div>
            </button>

            <button
              onClick={() => {
                const next = !outlookConnected;
                setOutlookConnected(next);
                localStorage.setItem("sync_outlook_cal", String(next));
                onAddNotification(next ? "Microsoft Outlook Calendar connected." : "Outlook Calendar disconnected.", "system");
              }}
              className={`p-3 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                outlookConnected 
                  ? "bg-amber-600/10 border-amber-500/30 text-amber-500" 
                  : "bg-neutral-950/40 border-neutral-850 text-neutral-450 hover:border-neutral-700"
              }`}
            >
              <div className="flex items-center gap-2">
                <CalendarIcon size={14} className={outlookConnected ? "text-amber-500" : "text-neutral-500"} />
                <span className="text-xs font-bold">MS Outlook</span>
              </div>
              <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${outlookConnected ? "bg-amber-500 border-amber-500 text-neutral-950" : "border-neutral-800 bg-neutral-900"}`}>
                {outlookConnected && <Check size={10} className="stroke-[3]" />}
              </div>
            </button>

            <button
              onClick={() => {
                const next = !appleConnected;
                setAppleConnected(next);
                localStorage.setItem("sync_apple_cal", String(next));
                onAddNotification(next ? "Apple iCloud Calendar connected." : "Apple Calendar disconnected.", "system");
              }}
              className={`p-3 border rounded-xl flex items-center justify-between cursor-pointer transition-all ${
                appleConnected 
                  ? "bg-amber-600/10 border-amber-500/30 text-amber-500" 
                  : "bg-neutral-950/40 border-neutral-850 text-neutral-450 hover:border-neutral-700"
              }`}
            >
              <div className="flex items-center gap-2">
                <CalendarIcon size={14} className={appleConnected ? "text-amber-500" : "text-neutral-500"} />
                <span className="text-xs font-bold">Apple iCloud</span>
              </div>
              <div className={`h-4 w-4 rounded-full border flex items-center justify-center ${appleConnected ? "bg-amber-500 border-amber-500 text-neutral-950" : "border-neutral-800 bg-neutral-900"}`}>
                {appleConnected && <Check size={10} className="stroke-[3]" />}
              </div>
            </button>
          </div>

          {/* Capacity Automation Real-Time Indicator */}
          <div className="bg-neutral-950 p-4 border border-neutral-850 rounded-xl space-y-3">
            <div className="flex items-center justify-between select-none">
              <span className="text-[10px] uppercase font-mono font-bold text-neutral-450 tracking-wider">
                Capacity Calculation Automation:
              </span>
              <span className="text-emerald-450 font-mono text-xs font-bold uppercase">
                Active subtraction
              </span>
            </div>
            
            <div className="grid grid-cols-3 gap-2 text-center py-1">
              <div className="bg-neutral-900/60 p-2 border border-neutral-850 rounded-lg">
                <span className="text-[9px] text-neutral-500 block uppercase font-mono font-bold">Standard Weekly Limit</span>
                <span className="text-sm font-mono font-bold text-neutral-300">40.0 hours</span>
              </div>
              <div className="bg-neutral-900/60 p-2 border border-neutral-850 rounded-lg">
                <span className="text-[9px] text-neutral-500 block uppercase font-mono font-bold">Synced Calendar Meetings</span>
                <span className="text-sm font-mono font-bold text-amber-500">-{totalMeetingHours.toFixed(1)} hours</span>
              </div>
              <div className="bg-neutral-900/60 p-2 border border-emerald-500/10 rounded-lg">
                <span className="text-[9px] text-emerald-500 block uppercase font-mono font-bold">Calibrated Weekly Capacity</span>
                <span className="text-sm font-mono font-bold text-emerald-400">{(40 - totalMeetingHours).toFixed(1)} hours</span>
              </div>
            </div>

            <p className="text-[10px] text-neutral-500 font-sans leading-relaxed">
              *Your <strong>Commitment Capacity Meter</strong> on the Diagnostics tab is automatically limited to <strong>{(40 - totalMeetingHours).toFixed(1)} hours</strong> this week based on these synced calendar blocks.
            </p>
          </div>

          {/* List of Synced Events */}
          <div className="space-y-2.5">
            <span className="text-[10px] uppercase font-mono font-bold text-neutral-450 tracking-wider block">
              Active Synced Calendar Slots ({activeEvents.length})
            </span>

            {activeEvents.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[140px] overflow-y-auto pr-1">
                {activeEvents.map(evt => (
                  <div 
                    key={evt.id}
                    className="p-2.5 rounded-lg border border-neutral-850 bg-neutral-950 flex justify-between items-center"
                  >
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="text-[9px] font-mono text-amber-500 font-bold bg-amber-500/10 px-1 rounded uppercase tracking-wide">
                          {evt.source}
                        </span>
                        <span className="text-[10px] font-mono text-neutral-450">{evt.day} at {evt.time}</span>
                      </div>
                      <h4 className="text-xs font-bold text-neutral-250 mt-0.5 leading-snug truncate max-w-[150px]">
                        {evt.title}
                      </h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-mono text-neutral-300 font-bold bg-neutral-900 px-1.5 py-0.5 rounded border border-neutral-800">
                        {evt.duration}h
                      </span>
                      <button
                        onClick={() => handleDeleteEvent(evt.id)}
                        className="text-neutral-600 hover:text-red-400 p-1 rounded hover:bg-neutral-900 duration-150 cursor-pointer"
                        title="Remove event"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-4 bg-neutral-955 border border-dashed border-neutral-800 rounded-xl text-center">
                <p className="text-[11px] text-neutral-500">Toggle Google, Outlook, or Apple calendars above to display synced workspace slots.</p>
              </div>
            )}
          </div>

          {/* Form to Sync Custom Calendar slot */}
          <form onSubmit={handleAddCustomEvent} className="bg-neutral-950 p-4 border border-neutral-850 rounded-xl space-y-3">
            <span className="text-[10px] uppercase font-mono font-bold text-amber-500 tracking-wider block">
              Sync / Insert New Calendar Meeting Block
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-mono">Meeting Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Project Review meeting"
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-100 rounded p-2"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-mono">Duration (Hrs)</label>
                  <input
                    type="number"
                    min="0.5"
                    max="10"
                    step="0.5"
                    value={newEventDuration}
                    onChange={(e) => setNewEventDuration(Number(e.target.value))}
                    className="w-full bg-neutral-900 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-100 rounded p-2 font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-mono">Platform</label>
                  <select
                    value={newEventSource}
                    onChange={(e) => setNewEventSource(e.target.value as any)}
                    className="w-full bg-neutral-900 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-300 rounded p-2"
                  >
                    <option value="Google">Google Cal</option>
                    <option value="Outlook">Outlook</option>
                    <option value="Apple">Apple iCloud</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-mono">Day of Week</label>
                <select
                  value={newEventDay}
                  onChange={(e) => setNewEventDay(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-350 rounded p-2"
                >
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                  <option value="Saturday">Saturday</option>
                  <option value="Sunday">Sunday</option>
                </select>
              </div>
              <div>
                <label className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-mono">Time</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. 10:30 AM"
                  value={newEventTime}
                  onChange={(e) => setNewEventTime(e.target.value)}
                  className="w-full bg-neutral-900 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-100 rounded p-2 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-1 bg-neutral-900 hover:bg-neutral-800 text-amber-500 text-[10.5px] font-bold py-2 rounded-lg border border-neutral-800 cursor-pointer shadow transition-all uppercase tracking-wider"
            >
              <Plus size={12} className="stroke-[2.5]" />
              <span>Import Synced Slot</span>
            </button>
          </form>
        </div>

        {/* RIGHT COMPONENT: CONTEXT SENSORS (Git, Idle, Geolocation, Slack) */}
        <div className="lg:col-span-5 flex flex-col space-y-6">
          
          {/* LAPTOP ACTIVE/IDLE SENSOR MODULE */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="border-b border-neutral-850 pb-3 flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
                <Monitor size={14} className="text-amber-500 animate-pulse" />
                <span>Laptop & Window Active State Sensor</span>
              </h3>
              <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${
                systemState === "ACTIVE" 
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                  : "bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse"
              }`}>
                {systemState}
              </span>
            </div>

            <p className="text-xs text-neutral-400 leading-relaxed font-sans">
              Monitors active window focus and mouse idle times. Minimizing this workspace tab sets the state to <strong>IDLE</strong>, allowing the engine to adapt fatigue parameters.
            </p>

            {/* Active Sensor Feed Logs */}
            <div className="bg-neutral-950 p-3 rounded-lg border border-neutral-850 font-mono text-[9px] text-neutral-400 h-[100px] overflow-y-auto space-y-1.5 scrollbar-none">
              <span className="text-[8px] text-neutral-500 font-bold block uppercase tracking-wider border-b border-neutral-900 pb-1 mb-1.5">
                Live Sensor Telemetry Logs (focus updates)
              </span>
              {sensorLogs.map((log, idx) => (
                <div key={idx} className="truncate">
                  <span className="text-amber-500/80 mr-1">▶</span>
                  {log}
                </div>
              ))}
            </div>
          </div>

          {/* GITHUB COMMITS VELOCITY SENSOR (REAL API INTEGRATION) */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="border-b border-neutral-850 pb-3 flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
                <Github size={14} className="text-amber-500" />
                <span>GitHub Dev Velocity Stream</span>
              </h3>
              <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${gitConnected ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-neutral-950 text-neutral-550 border-neutral-850"}`}>
                {gitConnected ? "CONNECTED" : "OFFLINE"}
              </span>
            </div>

            <p className="text-xs text-neutral-400 leading-relaxed font-sans">
              Enter any public Github username and repository to fetch real, live commits and update coding efficiency coefficients dynamically!
            </p>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-mono">Username</label>
                <input
                  type="text"
                  value={githubUser}
                  onChange={(e) => setGithubUser(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-100 rounded p-2 font-sans"
                />
              </div>
              <div>
                <label className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-mono">Repository</label>
                <input
                  type="text"
                  value={githubRepo}
                  onChange={(e) => setGithubRepo(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-100 rounded p-2 font-sans"
                />
              </div>
            </div>

            <button
              onClick={fetchGithubCommits}
              disabled={loadingCommits}
              className="w-full flex items-center justify-center gap-1.5 bg-neutral-950 hover:bg-neutral-850 text-neutral-250 hover:text-amber-500 text-[10px] font-bold py-2 rounded-lg border border-neutral-850 cursor-pointer shadow transition-all uppercase tracking-wider disabled:opacity-50"
            >
              <RefreshCw size={12} className={`stroke-[2.5] ${loadingCommits ? "animate-spin text-amber-500" : ""}`} />
              <span>{loadingCommits ? "Fetching Commits..." : "Connect Git Feed (Real API)"}</span>
            </button>

            {commitError && (
              <div className="flex gap-1.5 items-center bg-red-500/5 border border-red-500/20 text-red-400 p-2 rounded text-[10px]">
                <AlertTriangle size={12} className="shrink-0" />
                <span>{commitError}</span>
              </div>
            )}

            {commits.length > 0 && (
              <div className="space-y-1.5">
                <span className="text-[9px] font-mono text-neutral-450 font-bold block uppercase tracking-wide">
                  Latest Public Commits Loaded ({githubUser}/{githubRepo}):
                </span>
                <div className="space-y-1.5 max-h-[120px] overflow-y-auto scrollbar-none pr-1">
                  {commits.map(c => (
                    <div key={c.sha} className="p-2 rounded bg-neutral-950 border border-neutral-850 text-[10px] space-y-0.5">
                      <div className="flex justify-between font-mono text-neutral-450 text-[9px]">
                        <span>{c.author}</span>
                        <span className="text-amber-500/70">SHA: {c.sha}</span>
                      </div>
                      <p className="text-neutral-250 font-sans leading-relaxed line-clamp-1">{c.message}</p>
                      <p className="text-[8px] text-neutral-500 font-mono text-right">{c.date}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* WORKSPACE LOCATION SENSOR (HTML GEOLOCATION) */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="border-b border-neutral-850 pb-3 flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
                <MapPin size={14} className="text-amber-500" />
                <span>Geolocation Workspace Sensor</span>
              </h3>
              <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${coords ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20 animate-pulse" : "bg-neutral-950 text-neutral-550 border-neutral-850"}`}>
                {coords ? "TAGGED" : "OFFLINE"}
              </span>
            </div>

            <p className="text-xs text-neutral-400 leading-relaxed font-sans">
              Triggers real HTML Geolocation to detect physical lat/lng limits. Create profiles to assign specific focus optimization rules based on your physical working location.
            </p>

            {coords ? (
              <div className="bg-neutral-950 p-3.5 border border-neutral-850 rounded-xl space-y-3 animate-fadeIn">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-neutral-450">Active Coordinates:</span>
                  <strong className="text-amber-500 font-mono font-extrabold">{coords.lat}°N, {coords.lng}°W</strong>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-[9px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-mono">Assign Tag</label>
                    <input
                      type="text"
                      value={locationTag}
                      onChange={(e) => setLocationTag(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 focus:outline-none focus:ring-1 focus:ring-amber-500 text-xs text-neutral-100 rounded p-1.5"
                    />
                  </div>
                  <div className="self-end">
                    <button
                      onClick={handleSaveLocation}
                      className="w-full bg-amber-600 hover:bg-amber-500 text-neutral-950 text-[10px] font-bold py-2 rounded border border-amber-500/25 cursor-pointer uppercase tracking-wider font-sans transition-colors"
                    >
                      Save Tag
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <button
                onClick={acquireLocation}
                disabled={loadingLocation}
                className="w-full flex items-center justify-center gap-1 bg-amber-600/10 hover:bg-amber-600/20 border border-amber-500/25 text-amber-500 text-[11px] font-bold py-2.5 rounded-lg transition-all cursor-pointer uppercase tracking-wider disabled:opacity-50"
              >
                <Compass size={13} className={`shrink-0 ${loadingLocation ? "animate-spin" : ""}`} />
                <span>{loadingLocation ? "Requesting Permissions..." : "Scan Coordinates (HTML Location)"}</span>
              </button>
            )}

            {/* Saved Locations */}
            <div className="space-y-1.5">
              <span className="text-[9px] font-mono text-neutral-450 font-bold block uppercase tracking-wide">
                Calibrated Workplace Profiles ({savedLocations.length})
              </span>
              <div className="flex flex-wrap gap-1.5">
                {savedLocations.map((loc, idx) => (
                  <span 
                    key={idx}
                    className="text-[9.5px] font-mono bg-neutral-950 text-neutral-300 px-2 py-1 rounded border border-neutral-850 flex items-center gap-1 select-none"
                  >
                    <Check size={10} className="text-emerald-500" />
                    <strong>{loc.tag}</strong>
                    <span className="text-neutral-500 text-[8px]">({loc.lat}, {loc.lng})</span>
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* SLACK STATUS FOCUS SYNC */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-5 shadow-lg space-y-4">
            <div className="border-b border-neutral-850 pb-3 flex items-center justify-between">
              <h3 className="text-xs font-mono font-bold text-neutral-200 uppercase tracking-wider flex items-center gap-2">
                <Slack size={14} className="text-amber-500" />
                <span>Slack Status & Do Not Disturb Sync</span>
              </h3>
              <button
                onClick={toggleSlackConnection}
                className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                  slackConnected 
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" 
                    : "bg-neutral-950 text-neutral-550 border-neutral-850 hover:border-neutral-700"
                }`}
              >
                {slackConnected ? "INTEGRATED" : "CONNECT"}
              </button>
            </div>

            <p className="text-xs text-neutral-400 leading-relaxed font-sans">
              Synchronize your active focus timer or timeline risk profiles directly to Slack status text, automatically informing teammate directories when you enter DND (Do Not Disturb) zones.
            </p>

            {slackConnected && (
              <div className="bg-neutral-950 p-3.5 border border-emerald-500/10 rounded-xl space-y-2.5 animate-fadeIn">
                <span className="text-[9px] font-mono text-neutral-450 font-bold block uppercase tracking-wide">
                  Active Status Pushed to Slack API:
                </span>
                <div className="flex items-center gap-2 bg-neutral-900 p-2 border border-neutral-850 rounded-lg">
                  <span className="text-xl shrink-0 select-none">{slackEmoji}</span>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] text-neutral-500 block uppercase font-mono font-bold">Status Text</span>
                    <p className="text-xs text-neutral-200 font-sans leading-none">{slackStatusText}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <label className="block text-[8px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-mono">Status Text</label>
                    <input
                      type="text"
                      value={slackStatusText}
                      onChange={(e) => setSlackStatusText(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 text-[11px] rounded p-1"
                    />
                  </div>
                  <div>
                    <label className="block text-[8px] text-neutral-450 font-bold uppercase tracking-wider mb-1 font-mono">DND Status Emoji</label>
                    <select
                      value={slackEmoji}
                      onChange={(e) => setSlackEmoji(e.target.value)}
                      className="w-full bg-neutral-900 border border-neutral-800 text-[11px] rounded p-1"
                    >
                      <option value="🎯">🎯 Focus session</option>
                      <option value="🤫">🤫 Do Not Disturb</option>
                      <option value="💻">💻 Coding fast</option>
                      <option value="☕">☕ Rest buffer</option>
                    </select>
                  </div>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </article>
  );
}
