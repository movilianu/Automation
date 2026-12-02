from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import Select, WebDriverWait


class Page:
    def __init__(self, browser):
        self.browser = browser

    def find(self, selector):
        return WebDriverWait(self.browser, 5).until(
            lambda driver: driver.find_element(By.CSS_SELECTOR, selector)
        )

    def rows(self, selector):
        return self.browser.find_elements(By.CSS_SELECTOR, selector)

    def choose(self, selector, text):
        Select(self.find(selector)).select_by_visible_text(text)

    def fill(self, selector, text):
        field = self.find(selector)
        field.clear()
        field.send_keys(text)


class Dashboard(Page):
    def filter(self, zone, period):
        self.choose("#zone", zone)
        self.choose("#period", period)

    def totals(self):
        return tuple(self.find(selector).text for selector in ("#total", "#credits", "#average"))

    def sort(self):
        self.find("#sort").click()
        return [row.text for row in self.rows("#entries tr")]


class Checkout(Page):
    def continue_order(self):
        self.find("#next").click()
