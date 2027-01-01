import AppError from "../../utils/AppError";
import { ValidatedResponse } from "../auth/auth.controller";
import {
  CreateMonitorInput,
  GetMonitorInput,
  ListMonitorsInput,
  UpdateMonitorInput,
} from "./monitor.schema";
import { Request } from "express";
import {
  createUserMonitor,
  deleteUserMonitor,
  getUserMonitor,
  getUserMonitors,
  pauseUserMonitor,
  resumeUserMonitor,
  updateUserMonitor,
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

export const updateMonitor = async (
  req: Request,
  res: ValidatedResponse<UpdateMonitorInput>,
) => {
  const { monitorId } = res.locals.validated.params;
  const { id } = getAuthUser(req);

  const data = res.locals.validated.body;

  const updatedMonitor = await updateUserMonitor(id, monitorId, data);

  res
    .status(200)
    .json(new ApiResponse(200, updatedMonitor, "Monitor updated successfully"));
};

export const pauseMonitor = async (
  req: Request,
  res: ValidatedResponse<GetMonitorInput>,
) => {
  const { monitorId } = res.locals.validated.params;
  const { id } = getAuthUser(req);

  const updatedMonitor = await pauseUserMonitor(id, monitorId);

  res
    .status(200)
    .json(new ApiResponse(200, updatedMonitor, "Monitor paused successfully"));
};

export const resumeMonitor = async (
  req: Request,
  res: ValidatedResponse<GetMonitorInput>,
) => {
  const { monitorId } = res.locals.validated.params;
  const { id } = getAuthUser(req);

  const updatedMonitor = await resumeUserMonitor(id, monitorId);

  res
    .status(200)
    .json(new ApiResponse(200, updatedMonitor, "Monitor resumed successfully"));
};

export const deleteMonitor = async (
  req: Request,
  res: ValidatedResponse<GetMonitorInput>,
) => {
  const { monitorId } = res.locals.validated.params;
  const { id } = getAuthUser(req);

  await deleteUserMonitor(id, monitorId);

  res
    .status(200)
    .json(new ApiResponse(200, null, "Monitor deleted successfully"));
};
