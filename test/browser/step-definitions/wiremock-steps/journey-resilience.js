import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import {
  findWiremockRequest,
  getHeaderCaseInsensitive,
  listWiremockRequests
} from "../../support/wiremock-assertions.js";

When("they reload the check page", async function () {
  await this.page.reload({ waitUntil: "domcontentloaded" });
});

Then(
  "the backend received the identity-check request with the session_id header",
  async function () {
    const entry = await findWiremockRequest({
      method: "POST",
      url: "/identity-check"
    });

    expect(
      entry,
      "expected wiremock to have captured a POST /identity-check"
    ).toBeTruthy();

    const sessionId = getHeaderCaseInsensitive(
      entry.request.headers,
      "session_id"
    );
    expect(
      sessionId,
      "expected session_id header on /identity-check to equal ABADCAFE"
    ).toBe("ABADCAFE");
  }
);

Then(
  "the backend received the identity-check request with the txma-audit-encoded header",
  async function () {
    const entry = await findWiremockRequest({
      method: "POST",
      url: "/identity-check"
    });

    expect(
      entry,
      "expected wiremock to have captured a POST /identity-check"
    ).toBeTruthy();

    const txma = getHeaderCaseInsensitive(
      entry.request.headers,
      "txma-audit-encoded"
    );
    expect(
      txma,
      `expected txma-audit-encoded header on /identity-check to equal ${this.testTxmaAuditEncoded}`
    ).toBe(this.testTxmaAuditEncoded);
  }
);

// Asserting on the full request list makes a failure print the expected request
// alongside everything WireMock actually received this scenario.
Then(
  /^the backend received the identity-check request at (\S+)$/,
  async function (url) {
    const received = await listWiremockRequests();

    expect(
      received,
      `expected wiremock to have captured POST ${url}`
    ).toContain(`POST ${url}`);
  }
);

Then(
  /^the backend did not receive the identity-check request at (\S+)$/,
  async function (url) {
    const received = await listWiremockRequests();

    expect(
      received,
      `expected wiremock not to have captured POST ${url}`
    ).not.toContain(`POST ${url}`);
  }
);
