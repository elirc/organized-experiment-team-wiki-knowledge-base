export class ForbiddenError extends Error {
  constructor(message = "You do not have permission to perform this action.") {
    super(message);
    this.name = "ForbiddenError";
  }
}

export class AppNotFoundError extends Error {
  constructor(message = "The requested resource was not found.") {
    super(message);
    this.name = "AppNotFoundError";
  }
}
