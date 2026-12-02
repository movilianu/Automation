# Selenium Web Automation

This folder contains a fictional analytics dashboard and a sample order form, plus four Selenium tests. The tests check filtering, calculated totals, chart interactions, sorting, empty results, segment validation, and the five-step order flow.

## 1. Download the files and open the demo

1. Follow [Download and extract the source](../README.md#1-download-and-extract-the-source), then open **selenium-web-automation**. Check that you see `index.html`, `checkout.html`, and `requirements.txt`.
2. Double-click `index.html` to open it in your browser. The page title is **Studio Analytics Dashboard**. This manual walkthrough needs only a browser.
3. Choose **North** in **Studio zone** and **Spring** in **Period**. Expect one result, **Tern Glass**, and **80** credits. Hover over the chart entry to see its value. Change **Studio zone** to **Terrace** to see the empty state.
4. Click **Segments** to try adding a segment, or click **Sample order** to try the checkout workflow. Use a made-up alias. The form only offers sample destinations and vouchers. Reload the page to reset the data.

## 2. Install Python and check your browser

For the automated tests, install Python 3.11 or newer and either Chrome or Firefox. On Windows, enable the option to add Python to PATH if the installer offers it. Open a new terminal after the install. [Python downloads](https://www.python.org/downloads/)

[Open a terminal in this project folder](../README.md#2-open-a-terminal-in-the-project-folder) and check the version.

- **Windows PowerShell:** Run `py --version`. If `py` is missing but `python --version` works, use `python` in place of `py` in the environment creation command below.
- **macOS or Linux:** Run `python3 --version`. On Linux, if creating the environment reports that `venv` or `ensurepip` is unavailable, install your distribution's Python virtual-environment package. Debian and Ubuntu call it `python3-venv`.

## 3. Create the environment, install dependencies, and run tests

The first command creates an isolated Python environment in the `.venv` folder. The next two commands use that environment's Python directly, so you can run them without activating it. Run them one line at a time.

**Windows PowerShell, with Chrome**

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
```

**macOS or Linux, with Chrome**

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m pytest -v
```

Selenium can download the browser driver on the first run, which requires internet access. The browser runs in the background. At the end, expect **4 passed** in the terminal.

### Run with Firefox

Install Firefox first and finish the dependency installation above. In the same project folder, run the Firefox commands for your operating system.

**Windows PowerShell**

```powershell
$env:LUMEN_BROWSER = 'firefox'
.\.venv\Scripts\python.exe -m pytest -v
```

**macOS or Linux**

```sh
LUMEN_BROWSER=firefox .venv/bin/python -m pytest -v
```

On Windows, run `Remove-Item Env:LUMEN_BROWSER` in that terminal to switch back to the default Chrome run. In a new terminal, the default is already Chrome.

## If something gets stuck

| What you see | Check this |
| --- | --- |
| `requirements.txt` cannot be found | Your terminal is in the wrong folder. Open it from **selenium-web-automation**, where `requirements.txt` lives. |
| A browser or driver cannot be located | Check that your selected browser starts normally, and let Selenium reach the internet to obtain its driver. |
| No browser window appears | That is expected during automated tests. Open `index.html` directly for a visible manual run. |
| You want to run the tests again | Use the same pytest command. The virtual environment and installed packages can be reused. |
