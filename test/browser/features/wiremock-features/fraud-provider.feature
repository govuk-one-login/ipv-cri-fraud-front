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
