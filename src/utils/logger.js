import pkg from "../../package.json" with { type: "json" };
const { name } = pkg;
import {
  getLogger,
  logError
} from "@govuk-one-login/di-ipv-cri-common-express/lib/logger.js";

/** @type {import("pino").Logger} */
const LOGGER = getLogger(name);

export { LOGGER, logError };
