import AppError from "../../utils/AppError";
import { ValidatedResponse } from "../auth/auth.controller";
import {
  CreateMonitorInput,
  GetMonitorInput,
  ListMonitorsInput,
} from "./monitor.schema";
import { Request } from "express";
import {
  createUserMonitor,
  getUserMonitor,
  getUserMonitors,
} from "./monitor.service";
import ApiResponse from "../../utils/ApiResponse";
import { getAuthUser } from "../../utils/getAuthUser";

export const createMonitor = async (
  req: Request,
  res: ValidatedResponse<CreateMonitorInput>,
) => {
  const { id } = getAuthUser(req);

  const data = res.locals.validated.body;

  const monitor = await createUserMonitor(id, data);

  res
    .status(201)
    .json(new ApiResponse(201, monitor, "Monitor created successfully"));
};

export const getMonitors = async (
  req: Request,
  res: ValidatedResponse<ListMonitorsInput>,
) => {
  const { id } = getAuthUser(req);

  const query = res.locals.validated.query;

  const result = await getUserMonitors(id, query);

  res
    .status(200)
    .json(new ApiResponse(200, result, "Monitors fetched successfully"));
};

export const getMonitor = async (
  req: Request,
  res: ValidatedResponse<GetMonitorInput>,
) => {
  const { id } = getAuthUser(req);

  const { monitorId } = res.locals.validated.params;

  const monitor = await getUserMonitor(id, monitorId);

  res
    .status(200)
    .json(new ApiResponse(200, monitor, "Monitor fetched successfully"));
};
