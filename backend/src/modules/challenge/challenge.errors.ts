/**
 * Challenge errors.
 */

// --- IMPORTS ---
import { AppError } from '../../shared/errors/app-error.js';

// --- CODE ---
/**
 * Raised when no challenge has the given id.
 */
export class ChallengeNotFoundError extends AppError {
  static override readonly MESSAGE = 'Challenge not found!';
  static override readonly STATUS_CODE = 404;
  static override readonly LOG_LEVEL = 'warn';
}
