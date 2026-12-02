# Desktop Test Data Cleanup

An Electron app for clearing a fictional test profile. You can clear a single group or everything and watch the activity log show each record's state changes. The app starts its own local mock API.

## 1. Get the files and install Node.js

1. Follow [Download and extract the source](../README.md#1-download-and-extract-the-source), then open the **desktop-test-data-cleanup** folder. You should see `package.json`, `package-lock.json`, and `index.html`. If you already have the files, open this folder directly.
2. Download and install **Node.js 24 LTS** using the installer for your operating system. npm is included. On Windows, leave npm and the PATH option enabled if the installer offers them. Close any terminals you opened before installing and open a fresh one. [Node.js downloads](https://nodejs.org/en/download)
3. [Open a terminal in this project folder](../README.md#2-open-a-terminal-in-the-project-folder). Check the installation.

**Windows PowerShell**

```powershell
node --version
npm.cmd --version
```

**macOS or Linux**

```sh
node --version
npm --version
```

You should see a version for each. The `.cmd` form on Windows avoids PowerShell's script execution restriction.

## 2. Install the project and open the desktop window

Run the first command and wait for it to finish. It downloads the project's locked dependencies to `node_modules`. Then run the second command. It builds the TypeScript code and opens a window titled **Desktop Test Data Cleanup**. Keep the terminal open while you use the app.

**Windows PowerShell**

```powershell
npm.cmd ci
npm.cmd start
```

**macOS or Linux**

```sh
npm ci
npm start
```

## 3. Try a complete cleanup

1. In the app, select **Citrine workspace**.
2. Select **Marble Finch**. The profile screen shows five data groups and the records that are still present.
3. Click **Clear specimens**. You should see **Cleared 3 records** and a cleanup activity list with fictional desk and phase names. The other groups should still show their original counts.
4. Click **Clear all data**. The remaining five records are cleared and the group counts go to zero.
5. Click **Back** to return to the profile list. Type a fictional name in **Demo profile name** and click **Add profile** to create a fresh sample. You can also switch to **Indigo workspace**, which has its own sample profile.
6. Close the app window to stop it. Start it again to reset the sample data. On later visits, you can start at step 2's second command if you already installed the dependencies.

## 4. Run the tests or try the API

For the automated API test, open a terminal here and run `npm.cmd test` on Windows or `npm test` on macOS/Linux. Expect one passing test covering workspace isolation, selective cleanup, stale revisions, and retries.

For the optional Postman walkthrough:

1. Install and open the Postman desktop app. [Postman downloads](https://www.postman.com/downloads/)
2. In a terminal in this folder, run `node serve.cjs`. Leave it open. It prints the local API address `http://127.0.0.1:8766`.
3. In Postman, click **Import** and choose `desktop-test-data-cleanup.postman_collection.json` from this folder.
4. Open the **Desktop Test Data Cleanup** collection and choose **Run** to open the collection runner. Leave all five requests selected and run them in their listed order. The first request creates a profile and stores its ID for the following requests. Expect five passing checks.
5. When finished, press **Ctrl+C** in the terminal running `serve.cjs`.

## If something gets stuck

| What you see | Check this |
| --- | --- |
| `node` is unrecognized | Install Node.js, then close and reopen the terminal. |
| npm cannot find `package.json` | Open the terminal in **desktop-test-data-cleanup**, the folder that contains the file. |
| `npm ci` fails while downloading | Make sure you have internet access and that the ZIP was fully extracted. Run the command again when the connection is available. |
| Port 8766 is already in use | The optional Postman server may already be running. Use the existing server or stop it before starting another. |
