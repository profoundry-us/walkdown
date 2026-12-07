/*
 * The arithmetic of a port range (ADR 0019 §3), with no records in it.
 *
 * A range is named by its first port and holds RANGE_SIZE of them. 1024 is the
 * floor because below it the system reserves ports for itself. 49151 is the
 * ceiling because above it the system hands ports out at random to outgoing
 * connections, so a range there is a port some browser tab already has.
 */
import { refuse } from './refuse.js';

export const RANGE_SIZE = 100;
export const LOWEST_PORT = 1024;
export const HIGHEST_PORT = 49151;

/** The ports a range starting at `first` holds, as a pair of ends. */
export const spanOf = (first, size = RANGE_SIZE) => ({ first, last: first + size - 1 });

export const isPort = (n) => Number.isInteger(n) && n >= 1 && n <= 65535;

/** The ports two spans share, as `{ first, last }`, or null. */
export function sharedSpan(a, b) {
  const first = Math.max(a.first, b.first);
  const last = Math.min(a.last, b.last);
  return first <= last ? { first, last } : null;
}

/** Every port from `first` to `last`. */
export const portsIn = ({ first, last }) =>
  Array.from({ length: last - first + 1 }, (_, i) => first + i);

/**
 * Refuse a first port that no range may start at, with the sentence that says
 * which limit it broke. A range a person sets on purpose beside someone
 * else's, or over a standard port, is NOT refused here: that is a warning
 * (setRange), because a person who set it knew something this code does not.
 */
export function checkFirst(first, hubSpan) {
  if (!Number.isInteger(first)) {
    throw refuse(`A range starts at a whole port number, and ${JSON.stringify(first)} is not one.`);
  }
  if (first < LOWEST_PORT) {
    throw refuse(
      `A range cannot start at ${first}: ports below ${LOWEST_PORT} belong to the system. Start at ${LOWEST_PORT} or above.`,
    );
  }
  const span = spanOf(first);
  if (span.last > HIGHEST_PORT) {
    throw refuse(
      `A range from ${first} would run to ${span.last}, but above ${HIGHEST_PORT} the system hands ports out at random to outgoing connections. The last first port that fits is ${HIGHEST_PORT - RANGE_SIZE + 1}.`,
    );
  }
  const hit = sharedSpan(span, hubSpan);
  if (hit) {
    throw refuse(
      `A range from ${first} to ${span.last} would run into the hub's own ports, ${hubSpan.first} to ${hubSpan.last}. Pick one that starts at ${hubSpan.last + 1} or above, or ends below ${hubSpan.first}.`,
    );
  }
}

/** Refuse a port an app declares for itself, under the same limits as a range's ends. */
export function checkAppPort(port, hubSpan) {
  if (!Number.isInteger(port)) {
    throw refuse(`A port is a whole number, and ${JSON.stringify(port)} is not one.`);
  }
  if (port < LOWEST_PORT || port > HIGHEST_PORT) {
    throw refuse(
      `Port ${port} is outside ${LOWEST_PORT} to ${HIGHEST_PORT}, the ports a program may take without the system's leave.`,
    );
  }
  if (port >= hubSpan.first && port <= hubSpan.last) {
    throw refuse(
      `Port ${port} is one of the hub's own, ${hubSpan.first} to ${hubSpan.last}. An app never shares the hub's ports.`,
    );
  }
}
