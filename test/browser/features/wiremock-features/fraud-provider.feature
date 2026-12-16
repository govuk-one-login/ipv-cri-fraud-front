@QualityGateNewFeatureTest @QualityGateIntegrationTest
@mock-api:fraud-success
Feature: Fraud CRI - Provider specific content

  @mock-api:fraud-success
  Scenario: Fraud CRI - Experian is shown by default
    Given Authenticatable Anita has started the Fraud Journey
    And they can see the check page
    Then the who we check your details with text mentions Experian
    And the who we check your details with text does not mention Equifax

  @mock-api:fraud-success
  Scenario: Fraud CRI - Equifax is shown for the equifax feature set
    Given Authenticatable Anita has started the Fraud Journey with feature set equifax
    And they can see the check page
    Then the who we check your details with text mentions Equifax
    And the who we check your details with text does not mention Experian

  @mock-api:fraud-success
  Scenario: Fraud CRI - Experian identity check is sent to the default API
    Given Authenticatable Anita has started the Fraud Journey
    And they can see the check page
    When they continue to fraud check
    Then they should be redirected as a success
    And the backend received the identity-check request at /identity-check
    And the backend did not receive the identity-check request at /equifax/identity-check

  @mock-api:fraud-success
  Scenario: Fraud CRI - Equifax identity check is sent to the Equifax API
    Given Authenticatable Anita has started the Fraud Journey with feature set equifax
    And they can see the check page
    When they continue to fraud check
    Then they should be redirected as a success
    And the backend received the identity-check request at /equifax/identity-check
    And the backend did not receive the identity-check request at /identity-check
