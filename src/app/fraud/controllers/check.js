import Controller from "hmpo-form-wizard/lib/controller/index.js";
import { createPersonalDataHeaders } from "@govuk-one-login/frontend-passthrough-headers";
import { LOGGER, logError } from "../../../utils/logger.js";
import { config } from "../../../lib/config.js";

const {
  API: {
    BASE_URL,
    PATHS: { CHECK }
  }
} = config;

export class FraudCheckController extends Controller {
  async saveValues(req, res, callback) {
    const headers = {
      session_id: req.session.tokenId,
      ...createPersonalDataHeaders(`${BASE_URL}${CHECK}`, req)
    };

    try {
      LOGGER.info("check: calling identity-check");
      await req.customFetch(CHECK, {
        method: "POST",
        headers,
        timeoutMs: 30_000 // keep this shorter than the progress button timeout (see check.html)
      });
    } catch (error) {
      logError(req, error, {
        message: "check: identity-check call failed"
      });
      return callback(error);
    }

    return super.saveValues(req, res, callback);
  }
}
