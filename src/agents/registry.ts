import type { AgentName, AgentStatus } from '../types/database';

export interface AgentDescriptor {
  id: Exclude<AgentName, 'orchestrator'>;
  order: string;
  name: string;
  role: string;
  status: AgentStatus;
}

/**
 * Architectural registry of the six specialized BackToYou agents.
 * Orchestration and live Gemini/ADK execution will be wired in Prompt 05.
 */
export const SPECIALIZED_AGENTS: AgentDescriptor[] = [
  {
    id: 'vision',
    order: '01',
    name: 'Vision Agent',
    role: 'Extracts object category, colors, brand cues, and searchable tags from item photos.',
    status: 'idle',
  },
  {
    id: 'privacy',
    order: '02',
    name: 'Privacy Agent',
    role: 'Detects sensitive regions/PII in photos and prevents secret details from leaking.',
    status: 'idle',
  },
  {
    id: 'matching',
    order: '03',
    name: 'Matching Agent',
    role: 'Compares lost and found reports across attributes, time, and location proximity.',
    status: 'idle',
  },
  {
    id: 'verification',
    order: '04',
    name: 'Verification Agent',
    role: 'Evaluates claimant answers against private owner details and recommends review decisions.',
    status: 'idle',
  },
  {
    id: 'notification',
    order: '05',
    name: 'Notification Agent',
    role: 'Dispatches alerts for matches, claims, messages, and handover updates.',
    status: 'idle',
  },
  {
    id: 'handover',
    order: '06',
    name: 'Handover Agent',
    role: 'Recommends safe public handover locations and tracks dual-user confirmation.',
    status: 'idle',
  },
];
