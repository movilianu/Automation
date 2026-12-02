import os
from pathlib import Path

import pytest
from selenium import webdriver


@pytest.fixture
def browser():
    name = os.environ.get("LUMEN_BROWSER", "chrome").lower()
    if name == "firefox":
        options = webdriver.FirefoxOptions()
        options.add_argument("-headless")
        driver = webdriver.Firefox(options=options)
    elif name == "chrome":
        options = webdriver.ChromeOptions()
        options.add_argument("--headless=new")
        driver = webdriver.Chrome(options=options)
    else:
        raise ValueError("LUMEN_BROWSER must be chrome or firefox")
    driver.set_window_size(1280, 960)
    try:
        yield driver
    finally:
        driver.quit()


@pytest.fixture
def open_page(browser):
    def open_fixture(name):
        browser.get(Path(__file__).with_name(name).resolve().as_uri())
        return browser

    return open_fixture
