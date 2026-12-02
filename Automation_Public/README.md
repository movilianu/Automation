# Automation portfolio

Four QA projects with fictional data and local services. Choose one project and follow its guide. Each project runs on its own.

| Project | Try this first | What you need |
| --- | --- | --- |
| [Desktop test data cleanup](desktop-test-data-cleanup/README.md) | Open the desktop app and clear a sample profile. | Node.js |
| [Selenium web automation](selenium-web-automation/README.md) | Open the sample dashboard in a browser, then run four Selenium tests. | Chrome or Firefox. Install Python for the tests. |
| [Mobile transfer automation](mobile-transfer-automation/README.md) | Try the app in a regular browser, then run five automated browser tests. Emulator setup is optional. | Node.js. Install Android Studio or Xcode only for device testing. |
| [Test results ETL](test-results-etl/README.md) | Import two example test runs into SQLite, or bring up the Grafana dashboard. | Python for SQLite, or Docker for Grafana and PostgreSQL. |

## 1. Download and extract the source

1. On GitHub, open the repository's main page, where GitHub shows the file list. If you got here by opening a README inside a project folder, click the repository name at the top to go back to that main page.
2. Click the green **Code** button above the file list, then **Download ZIP**. That gives you one archive containing the repository. You can run the downloaded source without setting up Git. [GitHub download instructions](https://docs.github.com/en/repositories/working-with-files/using-files/downloading-source-code-archives)
3. Open **Downloads**. On Windows, right-click the ZIP, select **Extract All**, then **Extract**. On macOS, double-click the ZIP. On Linux, use the archive manager's **Extract** action.
4. Open the extracted folder. Open **Automation_Public** if you see it. If the four project folders are already visible, you are in the right place.
5. Open the project folder you want. Keep its files together. For example, the desktop folder has both `package.json` and `package-lock.json`. Follow that project's README.

If you already have the source locally, start at step 4. You can extract the ZIP anywhere you have write access. A short local path such as a folder under **Documents** is convenient.

## 2. Open a terminal in the project folder

- **Windows:** Open the project folder in File Explorer. Click the address bar, type `powershell`, and press **Enter**. In the new window, run `Get-Location` and `Get-ChildItem -Name`. The path should end with the project folder name, and the list should include its `README.md`.
- **macOS:** Open **Terminal** from **Applications → Utilities**. Type `cd` followed by a space. Drag the project folder from Finder onto the Terminal window, then press **Return**. Run `pwd` and `ls` to check that you are in the project folder.
- **Linux:** Open the project folder in your file manager. Use **Open in Terminal** if available. Otherwise, open a terminal and use `cd "/full/path/to/the/project-folder"`, replacing the sample path with yours. Run `pwd` and `ls` to check the location.

Copy commands without the surrounding backticks and run them in order. Press **Enter** after each command, and wait until the prompt comes back before moving on unless the project guide says to leave a server running. When the guide asks for a second terminal, repeat this step in the same project folder.
