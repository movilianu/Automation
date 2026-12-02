from selenium.webdriver.common.action_chains import ActionChains

from pages import Dashboard


def test_filters_update_cards_chart_and_table(open_page):
    board = Dashboard(open_page("index.html"))
    assert board.totals() == ("4", "240", "60.0")
    board.filter("North", "Spring")
    assert board.totals() == ("1", "80", "80.0")
    assert [row.text.split()[0] for row in board.rows("#entries tr")] == ["Tern"]
    ActionChains(board.browser).move_to_element(board.find("#chart button")).perform()
    assert board.find("#chart-detail").text == "Tern Glass: 80 credits"


def test_sorting_and_empty_state(open_page):
    board = Dashboard(open_page("index.html"))
    assert board.sort()[0].startswith("Tern Glass")
    assert board.sort()[0].startswith("Echo Tile")
    board.filter("Terrace", "All periods")
    assert board.totals() == ("0", "0", "—")
    assert board.find("#empty").is_displayed()
    assert not board.rows("#chart button")


def test_segment_validation_and_creation(open_page):
    board = Dashboard(open_page("index.html"))
    board.find("#settings").click()
    board.fill("#segment-name", "featured")
    board.fill("#threshold", "70")
    board.find("#segment-form button").click()
    assert "unique" in board.find("#segment-status").text
    board.fill("#segment-name", "Selected")
    board.find("#segment-form button").click()
    assert "Selected" in board.find("#segment-list").text
    assert "2 matching entries" in board.find("#segment-list").text
