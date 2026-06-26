/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/** Classification of failure or postponement risk */
export type RiskLevel = 'low' | 'medium' | 'high';

/**
 * Represents a granular micro-step for executing a parent task.
 */
export interface SubTask {
  /** Unique subtask identifier */
  id: string;
  /** Detailed subtask action title */
  title: string;
  /** Estimated work duration in minutes */
  durationMinutes: number;
  /** Completion flag */
  completed: boolean;
  /** Focus block timing (e.g., "9:00 - 9:30 AM") */
  timeSlot?: string;
}

/**
 * Highlights a specific scheduling factor or behavioral trend increasing deadline risk.
 */
export interface RiskContributor {
  /** Short identifier of the risk contributor factor */
  name: string;
  /** Numerical risk penalty percentage value (e.g. +25) */
  value: number;
}

/**
 * Indicates a hidden structural task or context prerequisite.
 */
export interface HiddenDependency {
  /** Name of the prerequisite block */
  dependencyTitle: string;
  /** Warning description outlining the structural downstream impact */
  warningText: string;
}

/**
 * Custom sensory alert configuration.
 */
export interface CustomTaskReminder {
  /** Unique reminder identifier */
  id: string;
  /** ISO datetime or simple local timestamp for timer trigger */
  triggerTime: string;
  /** Minute count preceding deadline for alarm dispatch */
  minutesBefore?: number;
  /** Reminder notification message text */
  message: string;
  /** State flag indicating whether alarm was dispatched */
  triggered: boolean;
}

/**
 * Primary deadline task structure of the Chronos registry.
 */
export interface Task {
  /** Unique task identifier */
  id: string;
  /** Brief title representing the deliverable */
  title: string;
  /** Thorough description explaining scope or prompt parameters */
  description: string;
  /** ISO string or local datetime marking submission limit */
  deadline: string;
  /** Estimated hours of high-concentration effort required */
  estimatedHours: number;
  /** Tracking of active hours dedicated to task execution */
  actualHoursSpent: number;
  /** Category group for profile alignment */
  category: string;
  /** Baseline level of importance */
  importance: 'critical' | 'high' | 'medium' | 'low';
  /** Array of decomposer operational subtask items */
  subtasks: SubTask[];
  /** Registry lists of required parent prerequisites */
  dependencies: string[];
  /** Task completion indicator */
  isCompleted: boolean;
  /** True if submission deadline elapsed without completion */
  missed: boolean;
  
  // Dynamic scores computed by AI or local priorities
  /** Normalized urgency metric ranging from 0 to 100 */
  calculatedPriorityScore: number;
  /** Predicted likelihood of failure or postponement ranging from 0 to 100 */
  riskScore: number;
  /** General severity scale classification of risk score */
  riskLevel: RiskLevel;
  /** Explanatory paragraph describing core timeline bottlenecks */
  riskReasoning?: string;
  /** Strategy outlining recovery timeslot offsets */
  alternativePlan?: string;

  // PREMIUM ADVANCED AI INTELLIGENCE FIELDS
  /** Collection of specific risk drivers contributing to final risk score */
  riskContributors?: RiskContributor[];
  /** Prerequisite timelines that are not explicitly scheduled but critically required */
  hiddenDependencies?: HiddenDependency[];
  /** AI-generated prediction advising the user from a future state perspective */
  futureSelfComment?: string;
  /** Probability percentage of on-time submission given available hours */
  realityCheckScore?: number;
  /** Description outlining why reality check limits are constrained */
  realityCheckWarning?: string;
  /** Advice suggesting optimal focus hours for this task type */
  energySchedulingPreference?: string;

  // ALERT Reminders & Alarms state
  /** Collection of custom user-defined alarms */
  reminders?: CustomTaskReminder[];
}

/**
 * Represents user capacity limit configurations and temporal performance parameters.
 */
export interface ProductivityProfile {
  /** Optimal hour bracket for critical execution (e.g. "9:00 AM - 11:30 AM") */
  focusPeakHours: string;
  /** Topic areas where the user historically procrastinates */
  struggleCategories: string[];
  /** Historically calculated task completion rates divided by day segment */
  completionRateByTimeOfDay: {
    morning: number;
    afternoon: number;
    evening: number;
    night: number;
  };
  /** Count of successful schedule corrections in current session */
  interventionsSucceeded: number;
  /** Maximum focus hours available per week (e.g., 35) */
  weeklyCapacityHours: number;
}

/**
 * Output of a hypothetical scheduling scenario simulation.
 */
export interface WhatIfSimulationResult {
  /** Projected post-delay risk score ranging from 0 to 100 */
  simulatedRiskScore: number;
  /** Risk percentage change compared to baseline */
  deltaChance: number;
  /** Narrative describing consequences of the delay action */
  explanation: string;
  /** Hypothetical salvage timeslots */
  alternativeSchedule: {
    time: string;
    action: string;
  }[];
  /** Step-by-step downstream impact logs propagating to other tasks */
  shockwavePipeline?: {
    cause: string;
    impact: string;
    level: 'warning' | 'critical' | 'neutral';
  }[];
}

/**
 * Output of a decision-impact analysis evaluation.
 */
export interface DecisionImpactResult {
  /** The target hypothetical decision text */
  decision: string;
  /** Associated focal task ID */
  associatedTaskId: string;
  /** Shift penalty added to overall risk score */
  impactScore: number;
  /** Projected time investment in minutes */
  timeCostMinutes: number;
  /** Clear actionable outcome decision recommendation */
  recommendation: 'proceed' | 'skip' | 'optimize';
  /** Narrative explaining structural tradeoffs */
  explanation: string;
  /** Buffer optimization suggestions */
  mitigationSteps: string[];
}

/**
 * Calculated aggregate statistics detailing student schedule overload.
 */
export interface ProcessedCapacityStats {
  /** Accumulated estimated hours of uncompleted tasks */
  committedHours: number;
  /** Maximum available focus hours in current view */
  capacityHours: number;
  /** Proportion of committed hours exceeding maximum limits */
  overcommittedPercent: number;
  /** Flag showing if schedule hours exceed available weekly capacity */
  isOverloaded: boolean;
}

/**
 * Generated script drafting email adjustments.
 */
export interface NegotiationDraft {
  /** Direct email header subject line */
  subject: string;
  /** Selected instructor or administrator name */
  recipient: string;
  /** Body content of email proposal */
  body: string;
}

/**
 * Revised step-by-step recovery plan parameters.
 */
export interface RecoveryPlanResult {
  /** Descriptive overview summarizing plan goals */
  message: string;
  /** Granular hourly recovery slots */
  steps: {
    day: string;
    timeSlot: string;
    focus: string;
  }[];
}

/**
 * Behavioral procrastination log item.
 */
export interface ProcrastinationInsight {
  /** Unique insight identifier */
  id: string;
  /** Description of identified behavioral pattern */
  behaviorPattern: string;
  /** Projected downstream workflow warning */
  impactWarning: string;
  /** Supporting telemetry statistic */
  observedStat: string;
  /** Category type grouping */
  category: 'efficiency' | 'timing' | 'accuracy';
}

/** Priority or system categories for alarm logs */
export type AlertType = 'deadline-warning' | 'risk-alert' | 'custom-alarm' | 'system';

/**
 * Notification alert drawer entry log.
 */
export interface NotificationAlert {
  /** Unique alert entry identifier */
  id: string;
  /** Associated task context ID */
  taskId?: string;
  /** Associated task descriptive title */
  taskTitle?: string;
  /** Priority category */
  type: AlertType;
  /** Log message */
  message: string;
  /** ISO datetime marking generation timestamp */
  timestamp: string;
  /** Read status flag */
  read: boolean;
}
