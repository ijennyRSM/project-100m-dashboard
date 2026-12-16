'use strict';
/**
 * Pure, immutable rest countdown.
 * State shapes (frozen, JSON-safe):
 *   { v: 1, status: 'running', endAtMs: <safe int ms> }
 *   { v: 1, status: 'paused', remainingMs: <int 0..MAX_MS> }
 * Every function returns a new frozen state (or a number) and never mutates input.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module !== null && module.exports) module.exports = api;
  if (typeof window === 'object' && window !== null) window.P100restclock = api;
})(this, function () {
  var MIN_S = 1;
  var MAX_S = 3600;
  var MAX_MS = MAX_S * 1000;

  function checkSeconds(seconds, name) {
    if (typeof seconds !== 'number' || !Number.isInteger(seconds) || seconds < MIN_S || seconds > MAX_S) {
      throw new RangeError(name + ' must be an integer from ' + MIN_S + ' to ' + MAX_S);
    }
    return seconds;
  }

  function checkNow(nowMs) {
    if (typeof nowMs !== 'number' || !Number.isSafeInteger(nowMs) || nowMs < 0) {
      throw new RangeError('nowMs must be a non-negative safe integer');
    }
    return nowMs;
  }

  function running(endAtMs) {
    if (!Number.isSafeInteger(endAtMs)) throw new RangeError('end time out of range');
    return Object.freeze({ v: 1, status: 'running', endAtMs: endAtMs });
  }

  function paused(remainingMs) {
    return Object.freeze({ v: 1, status: 'paused', remainingMs: remainingMs });
  }

  function hasOwn(o, k) {
    return Object.prototype.hasOwnProperty.call(o, k);
  }

  // Validates persisted / foreign state; throws RangeError on anything corrupt.
  function checkState(state) {
    if (typeof state !== 'object' || state === null || Array.isArray(state) || state.v !== 1) {
      throw new RangeError('invalid rest clock state');
    }
    if (state.status === 'running') {
      if (!hasOwn(state, 'endAtMs') || hasOwn(state, 'remainingMs') ||
          typeof state.endAtMs !== 'number' || !Number.isSafeInteger(state.endAtMs) || state.endAtMs < 0) {
        throw new RangeError('invalid running rest clock state');
      }
      return state;
    }
    if (state.status === 'paused') {
      if (!hasOwn(state, 'remainingMs') || hasOwn(state, 'endAtMs') ||
          typeof state.remainingMs !== 'number' || !Number.isInteger(state.remainingMs) ||
          state.remainingMs < 0 || state.remainingMs > MAX_MS) {
        throw new RangeError('invalid paused rest clock state');
      }
      return state;
    }
    throw new RangeError('invalid rest clock status');
  }

  function remainingMs(state, nowMs) {
    if (state.status === 'paused') return state.remainingMs;
    var left = state.endAtMs - nowMs;
    if (left <= 0) return 0;
    return left > MAX_MS ? MAX_MS : left; // clock moved backwards: never exceed the cap
  }

  function start(seconds, nowMs) {
    checkSeconds(seconds, 'seconds');
    checkNow(nowMs);
    return running(nowMs + seconds * 1000);
  }

  function remaining(state, nowMs) {
    checkState(state);
    checkNow(nowMs);
    return Math.ceil(remainingMs(state, nowMs) / 1000);
  }

  function pause(state, nowMs) {
    checkState(state);
    checkNow(nowMs);
    if (state.status === 'paused') return state;
    return paused(remainingMs(state, nowMs));
  }

  function resume(state, nowMs) {
    checkState(state);
    checkNow(nowMs);
    if (state.status === 'running') return state;
    return running(nowMs + state.remainingMs);
  }

  function extend(state, seconds, nowMs) {
    checkState(state);
    checkSeconds(seconds, 'seconds');
    checkNow(nowMs);
    var total = remainingMs(state, nowMs) + seconds * 1000;
    if (total > MAX_MS) throw new RangeError('extended rest exceeds ' + MAX_S + ' seconds');
    return state.status === 'paused' ? paused(total) : running(nowMs + total);
  }

  function isPaused(state) {
    return checkState(state).status === 'paused';
  }

  return Object.freeze({
    MIN_SECONDS: MIN_S,
    MAX_SECONDS: MAX_S,
    start: start,
    remaining: remaining,
    pause: pause,
    resume: resume,
    extend: extend,
    isPaused: isPaused
  });
});
