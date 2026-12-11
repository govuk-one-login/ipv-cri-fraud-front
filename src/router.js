import { featureSets } from "./app/fraud/feature-sets.js";
import {
  frontendUiMiddlewareIdentityBypass,
  locals
} from "@govuk-one-login/frontend-ui";
import { setScenarioHeader } from "@govuk-one-login/di-ipv-cri-common-express/lib/scenario-headers.js";
import { customFetchMiddleware } from "@govuk-one-login/di-ipv-cri-common-express/lib/custom-fetch.js";
import { redirectAsErrorToCallback } from "@govuk-one-login/di-ipv-cri-common-express/lib/error-handling.js";
import { oauth2Router } from "@govuk-one-login/di-ipv-cri-common-express/routes/oauth2/index.js";
import wizard from "hmpo-form-wizard";

import { steps } from "./app/fraud/steps.js";
import { fields } from "./app/fraud/fields.js";

const routingService = (router) => {
  router.use(locals.getGTM);
  router.use(locals.getDeviceIntelligence);
  router.use(setScenarioHeader);
  router.use(customFetchMiddleware);
  router.use(featureSets);
  router.use(frontendUiMiddlewareIdentityBypass);

  router.use("/oauth2", oauth2Router);

  const wizardOptions = {
    name: "fraud-cri-front",
    journeyName: "fraud",
    templatePath: "fraud"
  };

  router.use(wizard(steps, fields, wizardOptions));

  router.use(redirectAsErrorToCallback);
};

export { routingService };
