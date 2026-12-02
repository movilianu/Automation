from pages import Checkout


def test_order_requires_a_destination_and_preserves_choices_when_going_back(open_page):
    order = Checkout(open_page("checkout.html"))
    order.fill("#alias", "Ceramic Finch")
    order.continue_order()

    order.continue_order()
    assert order.find("#order-status").text == "Complete this step before continuing."
    order.choose("#destination", "Clay annex")
    order.continue_order()

    order.choose("#delivery", "Workshop drop-off")
    order.continue_order()
    order.choose("#payment", "Exhibition voucher")
    order.continue_order()
    assert "Clay annex" in order.find("#summary").text
    assert "Exhibition voucher" in order.find("#summary").text

    order.find("#previous").click()
    order.continue_order()
    assert "Exhibition voucher" in order.find("#summary").text
    order.continue_order()
    assert order.find("#order-status").text == "Sample order confirmed."
