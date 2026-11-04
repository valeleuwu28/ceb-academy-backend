import { DomainError } from "./DomainError.js";

export class AuthError extends DomainError {
  constructor(message = "Credenciales inválidas", code = "AUTH_ERROR") {
    super(message, 401, code);
    this.name = "AuthError";
  }
}
