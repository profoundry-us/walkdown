/*
 * A refusal the hub wrote, as opposed to a crash nobody planned for.
 *
 * The message is a finished sentence a person can act on, and `refused` is the
 * marker a caller tests for: print the sentence and stop, never a stack trace.
 * It is an ordinary Error with a flag, and not a class imported from the rest
 * of walkdown, because this folder imports nothing from the rest of walkdown
 * (ADR 0019 §7): the day the hub is lifted out, this file comes with it.
 */
export function refuse(message) {
  const error = new Error(message);
  /** @type {any} */ (error).refused = true;
  return error;
}
