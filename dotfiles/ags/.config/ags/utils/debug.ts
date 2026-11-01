import { programArgs } from "system";

const COLORS = {
  WARN: '\x1b[33m',
  ERROR: '\x1b[31m',
  INFO: '\x1b[32m',
  DEBUG: '\x1b[35m',
  RESET: '\x1b[0m'
}

export const DEBUG = programArgs.includes('--debug')

export const logger = {
  info: (...args: unknown[]) => {
    if (DEBUG) print(`${COLORS.INFO}[INFO]${COLORS.RESET}`, ...args)
  },
  debug: (...args: unknown[]) => {
    if (DEBUG) print(`${COLORS.DEBUG}[DEBUG]${COLORS.RESET}`, ...args)
  },
  warn: (...args: unknown[]) => {
    print(`${COLORS.WARN}[WARN]${COLORS.RESET}`, ...args)
  },
  error: (...args: unknown[]) => {
    print(`${COLORS.ERROR}[ERROR]${COLORS.RESET}`, ...args)
  }
}

