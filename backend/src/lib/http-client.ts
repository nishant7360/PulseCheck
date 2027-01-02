import http from "node:http";
import https from "node:https";

import { validateMonitorTarget } from "../security/ssrf-protection";

interface HttpCheckOptions {
  url: string;
  method: "GET" | "HEAD";
  timeoutSeconds: number;
}

interface HttpCheckResult {
  statusCode: number;
  responseTimeMs: number;
}

export const executeHttpCheck = async (
  options: HttpCheckOptions,
): Promise<HttpCheckResult> => {
  const startedAt = performance.now();

  const target = await validateMonitorTarget(options.url);

  const client = target.url.protocol === "https:" ? https : http;

  const remainingMs =
    options.timeoutSeconds * 1000 - (performance.now() - startedAt);

  if (remainingMs <= 0) {
    throw new Error("Request timed out");
  }

  return new Promise<HttpCheckResult>((resolve, reject) => {
    const request = client.request(
      target.url,
      {
        method: options.method,

        agent: false,
        family: target.family,

        maxHeaderSize: 16 * 1024,

        headers: {
          "User-Agent": "PulseCheck/1.0",
          Accept: "*/*",
        },

        lookup: (_hostname, _options, callback) => {
          callback(null, target.address, target.family);
        },
      },

      (response) => {
        clearTimeout(timer);

        const responseTimeMs = Math.round(performance.now() - startedAt);

        const statusCode = response.statusCode ?? 0;

        resolve({
          statusCode,
          responseTimeMs,
        });

        response.destroy();
      },
    );

    const timer = setTimeout(() => {
      request.destroy(new Error("Request timed out"));
    }, remainingMs);

    request.on("error", (error) => {
      clearTimeout(timer);
      reject(error);
    });

    request.end();
  });
};
