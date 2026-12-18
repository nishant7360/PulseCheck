import type { RequestHandler } from "express";
import type { ZodType } from "zod";

const validate = (schema: ZodType): RequestHandler => {
  return async (req, res, next) => {
    try {
      const validatedData = await schema.parseAsync({
        body: req.body,
        params: req.params,
        query: req.query,
      });

      res.locals.validated = validatedData;

      next();
    } catch (error) {
      next(error);
    }
  };
};

export default validate;
