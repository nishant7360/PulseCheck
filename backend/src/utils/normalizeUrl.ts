import AppError from "./AppError";

export const normalizeMonitorUrl = (input: string): string => {
  let url: URL;

  try {
    url = new URL(input);
  } catch {
    throw new AppError("Invalid URL", 400);
  }

  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new AppError("Only HTTP and HTTPS URLs are allowed", 400);
  }

  if (url.username || url.password) {
    throw new AppError("URLs containing credentials are not allowed", 400);
  }

  url.hash = "";

  const normalizedUrl = url.toString();

  if (normalizedUrl.length > 2048) {
    throw new AppError("URL is too long", 400);
  }

  return normalizedUrl;
};
