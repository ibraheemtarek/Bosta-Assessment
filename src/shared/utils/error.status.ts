// Maps thrown errors to HTTP status, message, and details.
export function mapErrorToHttp(error: any) {
    let status = 500;
    let message = error?.message || "Internal server error";
    let details = error?.details;
  
    if (typeof error?.statusCode === "number") {
      status = error.statusCode;
    } else {
      switch (error?.name) {
        case "ValidationError":
          status = 400;
          break;
        case "NotFoundError":
          status = 404;
          break;
        case "ConflictError":
          status = 409;
          break;
        case "UnauthorizedError":
          status = 401;
          break;
        case "ForbiddenError":
          status = 403;
          break;
        case "UnprocessableEntityError":
          status = 422;
          break;
        default:
          status = 500;
      }
    }
  
    return { status, message, details };
  }