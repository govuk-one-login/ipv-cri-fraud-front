import Controller from "hmpo-form-wizard/lib/controller/index.js";
import { customFetchMiddleware } from "@govuk-one-login/di-ipv-cri-common-express/lib/custom-fetch.js";
import { createPersonalDataHeaders } from "@govuk-one-login/frontend-passthrough-headers";
import { LOGGER, logError } from "../../../utils/logger.js";
import { config } from "../../../lib/config.js";

const {
  API: {
    BASE_URL,
    PATHS: { CHECK }
  }
} = config;

// common-express builds customFetch from req.app.get("API.BASE_URL"), so run
// it against a derived request that returns the given base URL. This leaves
// req.customFetch and the shared app settings (used by /session) untouched.
const createCustomFetchForBaseUrl = (req, baseUrl) => {
  const baseUrlReq = Object.create(req, {
    app: { value: { get: () => baseUrl } }
  });
  customFetchMiddleware(baseUrlReq, undefined, (error) => {
    if (error) throw error;
  });
  return baseUrlReq.customFetch;
};

// Shown in the "Who we check your details with" content. Add the Equifax
// privacy URL once we have it; until then its name is shown without a link.
const PROVIDER_DETAILS = {
  experian: {
    name: "Experian",
    url: "https://www.experian.co.uk/privacy/privacy-and-your-data?utm_medium=internalRef&utm_source=Consumer%20Services"
  },
  equifax: {
    name: "Equifax",
    url: undefined
  }
};

const getIdentityCheckTarget = (req) => {
  if (req.session.provider === "equifax") {
    const baseUrl = config.API.EQUIFAX_BASE_URL;
    if (!baseUrl) {
      throw new Error("EQUIFAX_API_BASE_URL is not configured");
    }
    return {
      baseUrl,
      customFetch: createCustomFetchForBaseUrl(req, baseUrl)
    };
  }

  return { baseUrl: BASE_URL, customFetch: req.customFetch };
};

export class FraudCheckController extends Controller {
  locals(req, res, callback) {
    super.locals(req, res, (error, locals) => {
      if (error) return callback(error);
      const provider = req.session.provider;
      const { name, url } =
        PROVIDER_DETAILS[provider] ?? PROVIDER_DETAILS.experian;
      callback(null, {
        ...locals,
        provider,
        providerName: name,
        providerUrl: url
      });
    });
  }

  async saveValues(req, res, callback) {
    try {
      const { baseUrl, customFetch } = getIdentityCheckTarget(req);

      const headers = {
        session_id: req.session.tokenId,
        ...createPersonalDataHeaders(`${baseUrl}${CHECK}`, req)
      };

      LOGGER.info(
        { provider: req.session.provider },
        "check: calling identity-check"
      );
      await customFetch(CHECK, {
        method: "POST",
        headers,
        timeoutMs: 30_000 // keep this shorter than the progress button timeout (see check.html)
      });
    } catch (error) {
      logError(req, error, {
        message: "check: identity-check call failed",
        fields: {
          provider: req.session.provider
        }
      });
      return callback(error);
    }

    return super.saveValues(req, res, callback);
  }
}
