import type { Project } from "./content";

export type ManagedProject = {
  project: Project;
  published: boolean;
  featured: boolean;
  revision: number;
};

export const LEAD_STATUSES = ["New", "Contacted", "In progress", "Closed"] as const;
export type LeadStatus = typeof LEAD_STATUSES[number];

export type Lead = {
  id: string;
  name: string;
  email: string;
  phone: string;
  brief: string;
  source: string;
  status: LeadStatus;
  notes: string;
  createdAt: string;
  revision: number;
};

export type FormResult = { error?: string; success?: string };
