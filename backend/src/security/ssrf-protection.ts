import AppError from "../utils/AppError";

import { normalizeMonitorUrl } from "../utils/normalizeUrl";

import { isPublicIp } from "./ip-validation";
import { resolveHostname } from "./dns-resolution";

export interface ValidatedTarget {
  url: URL;
  address: string;
  family: 4;
}

export const validateMonitorTarget = async (
  input: string,
): Promise<ValidatedTarget> => {
  const url = new URL(normalizeMonitorUrl(input));

  const expectedPort = url.protocol === "https:" ? "443" : "80";

  if (url.port && url.port !== expectedPort) {
    throw new AppError("Unsupported destination port", 400);
  }

  const hostname = url.hostname.replace(/^\[/, "").replace(/\]$/, "");

  const addresses = await resolveHostname(hostname);

  for (const target of addresses) {
    if (target.family !== 4 || !isPublicIp(target.address)) {
      throw new AppError("Network destination is not allowed", 400);
    }
  }

  const selectedAddress = addresses[0];

  if (!selectedAddress) {
    throw new AppError("No valid destination found", 400);
  }

  return {
    url,
    address: selectedAddress.address,
    family: 4,
  };
};
