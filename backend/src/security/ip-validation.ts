import ipaddr from "ipaddr.js";

export const isPublicIp = (address: string): boolean => {
  try {
    if (!ipaddr.isValid(address)) {
      return false;
    }

    const ip = ipaddr.process(address);

    if (ip.kind() !== "ipv4") {
      return false;
    }

    return ip.range() === "unicast";
  } catch {
    return false;
  }
};
