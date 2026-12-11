import { LOGGER } from "../../utils/logger.js";
import { config } from "../../lib/config.js";

export const featureSets = function (req, res, next) {
  const featureSet = req.query.featureSet;
  const isValidFeatureSet = /^\w{1,32}(,\w{1,32})*$/.test(featureSet);
  if (!isValidFeatureSet) {
    return next(new Error("Invalid feature set ID"));
  }

  if (featureSet !== undefined) {
    LOGGER.info(`feature set is ${featureSet}`);
    req.session.featureSet = featureSet;
    if (
      config.EQUIFAX_CHECK_ENABLED &&
      featureSet.split(",").includes("equifax")
    ) {
      req.session.provider = "equifax";
    }
  }

  if (!config.EQUIFAX_CHECK_ENABLED) {
    req.session.provider = "experian";
  }

  req.session.provider ??= "experian";
  next();
};
