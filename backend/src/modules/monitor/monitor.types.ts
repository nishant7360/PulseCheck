import type {
  CreateMonitorInput,
  ListMonitorsInput,
  UpdateMonitorInput,
} from "./monitor.schema";

export type CreateMonitorData = CreateMonitorInput["body"];

export type ListMonitorsQuery = ListMonitorsInput["query"];

export type UpdateMonitorData = UpdateMonitorInput["body"];
