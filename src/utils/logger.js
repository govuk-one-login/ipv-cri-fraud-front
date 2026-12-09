import pkg from "../../package.json" with { type: "json" };
const { name } = pkg;
import { getLogger } from "@govuk-one-login/di-ipv-cri-common-express/lib/logger.js";

export { logError } from "@govuk-one-login/di-ipv-cri-common-express/lib/logger.js";
export const LOGGER = getLogger(name);
