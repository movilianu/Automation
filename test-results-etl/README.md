# Test Results ETL

This project generates two fictional test runs, then imports the JMeter samples, Allure results, nested retries, attachments, logs, and metrics into a database. Choose **Path A** for the quickest first run or **Path B** to explore the Grafana dashboard. Both paths use the same sample data.

## 1. Get the project files

Follow [Download and extract the source](../README.md#1-download-and-extract-the-source), then open **test-results-etl**. Check that it contains `requirements.txt`, `ingest.py`, `make_fixtures.py`, and `compose.yaml`. [Open a terminal in this folder](../README.md#2-open-a-terminal-in-the-project-folder).

## Path A. Run locally with Python and SQLite

### Install Python

Install Python 3.11 or newer. On Windows, enable the PATH option if the installer offers it. Close and reopen the terminal after installation. Check your installation with `py --version` on Windows or `python3 --version` on macOS/Linux. If Windows has the `python` command but lacks `py`, use `python` for the first command below. [Python downloads](https://www.python.org/downloads/)

### Run the import

Run these commands in order. Each command should finish before you start the next one.

**Windows PowerShell**

```powershell
py -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m alembic upgrade head
.\.venv\Scripts\python.exe make_fixtures.py
.\.venv\Scripts\python.exe ingest.py demo-runs
```

**macOS or Linux**

```sh
python3 -m venv .venv
.venv/bin/python -m pip install -r requirements.txt
.venv/bin/python -m alembic upgrade head
.venv/bin/python make_fixtures.py
.venv/bin/python ingest.py demo-runs
```

The commands create a virtual environment, install libraries, create the SQLite schema, generate the sample ZIP bundles, and import the runs. The resulting `demo.sqlite3` file and `demo-runs` folder appear in **test-results-etl**.

On a fresh run, expect this output:

```text
studio-run-01 imported
studio-run-02 imported
allure / passed: 2 result(s), 495.0 ms average
jmeter / failed: 2 result(s), 330.0 ms average
jmeter / passed: 4 result(s), 180.0 ms average
```

Repeat the last command to check deduplication. Expect **already imported** for both runs and the same counts. For the built-in tests, run `.\.venv\Scripts\python.exe -m unittest -v` on Windows or `.venv/bin/python -m unittest -v` on macOS/Linux. Expect two passing tests.

## Path B. Run PostgreSQL and Grafana with Docker

1. Install Docker Desktop for your operating system. Open it and wait until Docker is running. On Linux, Docker Engine with the Compose plugin also works. This path installs the Python libraries and database inside containers. [Docker Desktop setup](https://docs.docker.com/desktop/)
2. Open a terminal in **test-results-etl**. Check the installation and start the stack.

   ```sh
   docker --version
   docker compose version
   docker compose up --build -d
   ```

3. Wait for the first download and build. Check the services and the importer output.

   ```sh
   docker compose ps -a
   docker compose logs importer
   ```

   The **importer** should show **Exited (0)** after it finishes. Its logs should show two imported runs and their result counts. The database and Grafana should continue running.

4. In your web browser, open [http://127.0.0.1:3300](http://127.0.0.1:3300). Sign in with username `admin` and the local demo password `mica_dashboard_example`.
5. In Grafana, open **Dashboards** and select **Test Results ETL**. The tables show execution totals, nested steps, logs, device metadata, metrics and attachment sizes.
6. When you are finished, run `docker compose down` from **test-results-etl**. That stops the containers and keeps the demo database volume. To reopen the dashboard later, run `docker compose up -d` from this same folder.

## If something gets stuck

| What you see | Check this |
| --- | --- |
| The shell cannot find `ingest.py` or Compose cannot find its configuration | Open the terminal in **test-results-etl**. |
| SQLite says a table is missing | Run the Alembic command from Path A before importing. |
| Docker cannot connect to its daemon | Open Docker Desktop and wait for it to finish starting before retrying. |
| Grafana will not load | Check `docker compose ps -a` and `docker compose logs importer grafana`. Grafana starts after the import succeeds. |
| Port 3300 is in use | Change the host port in `compose.yaml` from `127.0.0.1:3300:3000` to `127.0.0.1:3301:3000`, rerun the Compose start command, and open port 3301 instead. |

## Import your own synthetic fixture

Create a uniquely named folder under `demo-runs`. Put `device.json` with a `label` inside `bundle.zip`. Include either `jmeter/samples.csv` with the columns `label,elapsed,success`, or `allure/*-result.json` and any attachment files the results reference. A bundle can contain both. Optional `logs/*.log` files link to an Allure execution when the log basename matches its UUID. A line such as `metric stream-rate 995 kbps` becomes a metric row.

Create an empty file named `READY` in the run folder after the ZIP is complete, then rerun the import command. Use a new run folder name if the archive contents change.
