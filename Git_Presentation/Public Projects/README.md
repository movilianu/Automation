# Storefront Checkout Tests

Archived Python practice suite that combines Selenium, Helium, and pytest. The two end-to-end examples explore different ways to express a purchase workflow. The other folders focus on cart and summary, sign-in, address selection, shipping, and payment.

Start by reading `test_e2e_flow_first.py` and `test_e2e_flow_second.py`. The external storefront and selectors are historical. The suite also contains older WebDriver setup calls that may need adaptation to your browser and Selenium version.

If porting it to a test storefront, set `DEMO_CHECKOUT_URL`, `DEMO_CHECKOUT_USERNAME`, and `DEMO_CHECKOUT_PASSWORD` in your local shell. Use a disposable demo account and a storefront you control. The [local Selenium web automation project](../../Automation_Public/selenium-web-automation/README.md) includes a ready-to-run checkout fixture.
