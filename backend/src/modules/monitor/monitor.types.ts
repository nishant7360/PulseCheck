import type { CreateMonitorInput, ListMonitorsInput } from "./monitor.schema";

export type CreateMonitorData = CreateMonitorInput["body"];

export type ListMonitorsQuery = ListMonitorsInput["query"];
