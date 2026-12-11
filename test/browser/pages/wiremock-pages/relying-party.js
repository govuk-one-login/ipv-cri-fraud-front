export class RelyingPlaywrightDevPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;
  }

  async goto(featureSet) {
    this.startingUrl =
      "http://localhost:5030/oauth2/authorize?request=lorem&client_id=standalone";
    if (featureSet) {
      this.startingUrl += `&featureSet=${encodeURIComponent(featureSet)}`;
    }

    await this.page.goto(this.startingUrl);
  }

  isRelyingPartyServer() {
    return new URL(this.page.url()).origin === "http://localhost:8030";
  }

  hasSuccessQueryParams() {
    const { searchParams } = new URL(this.page.url());

    return (
      searchParams.get("client_id") === "standalone" &&
      searchParams.get("state") === "sT@t3" &&
      searchParams.get("code") === "FACEFEED"
    );
  }

  hasErrorQueryParams() {
    const { searchParams } = new URL(this.page.url());

    return (
      searchParams.get("error") === "server_error" &&
      searchParams.get("error_description") === "general error"
    );
  }
}
