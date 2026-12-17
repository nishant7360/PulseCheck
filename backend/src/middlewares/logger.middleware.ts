import pinoHttp from "pino-http";
import logger from "../lib/logger.js";

const loggerMiddleware = pinoHttp({
  logger,

  serializers: {
    req(req) {
      return {
        id: req.id,
        method: req.method,
        url: req.url?.split("?")[0],
      };
    },

    res(res) {
      return {
        statusCode: res.statusCode,
      };
    },
  },

  autoLogging: {
    ignore: (req) => req.url === "/favicon.ico",
  },

  customLogLevel(req, res, err) {
    if (err || res.statusCode >= 500) {
      return "error";
    }

    if (res.statusCode >= 400) {
      return "warn";
    }

    return "info";
  },
});

export default loggerMiddleware;
