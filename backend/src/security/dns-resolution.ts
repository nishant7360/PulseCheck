import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

import AppError from "../utils/AppError";

export interface ResolvedAddress {
  address: string;
  family: number;
}

export const resolveHostname = async (
  hostname: string,
): Promise<ResolvedAddress[]> => {
  const family = isIP(hostname);

  if (family !== 0) {
    return [
      {
        address: hostname,
        family,
      },
    ];
  }

  try {
    const addresses = await lookup(hostname, {
      all: true,
      family: 4,
    });

    if (addresses.length === 0) {
      throw new AppError("Hostname could not be resolved", 400);
    }

    return addresses;
  } catch {
    throw new AppError("Hostname could not be resolved", 400);
  }
};
