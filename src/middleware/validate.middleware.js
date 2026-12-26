import { sendError } from "../utils/apiResponse.js";

export const validate = (schema, source = "body") => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const formattedErrors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return sendError(res, 400, "Validation failed", formattedErrors);
    }

    // In Express 5, req.query is a read-only getter, so store validated query separately
    if (source === "query") {
      req.validatedQuery = value;
    } else {
      req[source] = value;
    }

    next();
  };
};
