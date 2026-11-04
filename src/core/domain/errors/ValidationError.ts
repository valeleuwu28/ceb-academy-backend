import { DomainError } from "./DomainError.js";

export class ValidationError extends DomainError {
  constructor(
    message = "Datos inválidos",
    public readonly details?: unknown,
  ) {
    super(message, 400, "VALIDATION_ERROR");
    this.name = "ValidationError";
  }
}
