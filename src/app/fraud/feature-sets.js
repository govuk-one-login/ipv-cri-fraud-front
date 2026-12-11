import { LOGGER } from "../../utils/logger.js";

export const featureSets = function (req, res, next) {
  const featureSet = req.query.featureSet;
  const isValidFeatureSet = /^\w{1,32}(,\w{1,32})*$/.test(featureSet);
  if (!isValidFeatureSet) {
    return next(new Error("Invalid feature set ID"));
  }

  if (featureSet !== undefined) {
    LOGGER.info(`feature set is ${featureSet}`);
    req.session.featureSet = featureSet;
    if (featureSet.split(",").includes("equifax")) {
      req.session.provider = "equifax";
    }
  }

  req.session.provider ??= "experian";
  next();
};
