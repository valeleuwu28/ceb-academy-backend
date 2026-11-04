import { DomainError } from "./DomainError.js";

export class NotFoundError extends DomainError {
  constructor(message = "Recurso no encontrado") {
    super(message, 404, "NOT_FOUND");
    this.name = "NotFoundError";
  }
}
