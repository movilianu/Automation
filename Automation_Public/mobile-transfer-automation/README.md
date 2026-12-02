# Mobile Transfer Automation

A fictional transfer app and its automated tests. The desktop browser setup is the easiest way to try it. Appium runs the same five workflows in Android Chrome or iOS Simulator Safari. Maestro has a separate Android flow.

## 1. Download the files and install Node.js

1. Follow [Download and extract the source](../README.md#1-download-and-extract-the-source), then open **mobile-transfer-automation**. Check that you see `package.json`, `package-lock.json`, `serve.mjs`, and `trail.yaml`.
2. Install **Node.js 24 LTS** for your system. npm is included. On Windows, leave npm and the PATH option enabled if the installer offers them. Close and reopen your terminal after installation. [Node.js downloads](https://nodejs.org/en/download)
3. [Open a terminal in this project folder](../README.md#2-open-a-terminal-in-the-project-folder). Run the commands for your system. The first two commands should print versions, and the last one downloads the project dependencies.

**Windows PowerShell**

```powershell
node --version
npm.cmd --version
npm.cmd ci
```

**macOS or Linux**

```sh
node --version
npm --version
npm ci
```

## 2. Try the app in your regular browser

1. In the project terminal, run `npm.cmd start` on Windows or `npm start` on macOS/Linux.
2. Keep that terminal open. When you see **Transfer Demo** followed by its address, open [http://127.0.0.1:8765/trail](http://127.0.0.1:8765/trail) in your browser.
3. Click **Open sample profile**, then **Create transfer**. Click **View details** on a transfer and try **Advance phase** or **Move to next window**. Try **Saved data** to add and remove sample entries. **Sign out** ends the demo session.
4. To stop the server, go back to the terminal that started it and press **Ctrl+C**.

## 3. Run automated tests on your computer

Stop the manual server from step 2 first. The desktop browser test command starts and stops its own copy of the server on port 8765. Run both commands from **mobile-transfer-automation**.

**Windows PowerShell**

```powershell
npm.cmd run test:api
npm.cmd test
```

**macOS or Linux**

```sh
npm run test:api
npm test
```

Expect one passing API test and **5 passing** WebdriverIO tests. The first browser run may download Chrome and its driver. The test browser runs in the background.

## 4. Optional: Run the tests on an Android emulator with Appium

### Create and start an emulator

1. Install Android Studio. Open **Device Manager** from the welcome screen or IDE tools menu. Create a virtual Pixel device using a **Google Play** system image so that Chrome is available. If you also plan to run Maestro, use Android 14 (API 34). [Android Studio](https://developer.android.com/studio)
2. Open Android Studio's **SDK Manager** and note the **Android SDK Location**. Under **SDK Tools**, make sure **Android SDK Platform-Tools**, **Android Emulator**, and **Android SDK Build-Tools** are installed.
3. Start the virtual device. Unlock it, open Chrome once, and complete any first-run prompts.
4. Set `ANDROID_HOME` to the SDK location and `JAVA_HOME` to your JDK installation directory. Add the SDK's `platform-tools` and your JDK's `bin` folder to PATH. If `adb devices` or `java -version` fails, correct those paths before continuing. [Appium Android prerequisites](https://appium.io/docs/en/latest/quickstart/uiauto2-driver/)

On Windows, search the Start menu for **Edit environment variables for your account**. Use **New** to add the two variables and **Edit** on the user **Path** to add the two directories. Reopen PowerShell before checking the commands again. On macOS/Linux, export the two variables with the installation paths for your machine and add the two directories to PATH in your shell configuration.

### Install Appium and run the suite

Use three terminals. Open each one in **mobile-transfer-automation**. On Windows PowerShell, type `npm.cmd` for `npm` and `appium.cmd` for `appium` in the commands below.

**Terminal 1 — Appium**

```sh
npm install -g appium
appium --version
appium driver install uiautomator2
appium driver doctor uiautomator2
appium --address 127.0.0.1 --port 4723
```

Run the install commands once. Resolve missing required items reported by the doctor and keep this terminal open after starting Appium. [Appium installation](https://appium.io/docs/en/latest/quickstart/install/)

**Terminal 2 — Demo server**

```sh
npm start
```

Keep it open. It serves the app on port 8765.

**Terminal 3 — Emulator connection and tests**

```sh
adb devices
adb reverse tcp:8765 tcp:8765
npm run test:android
```

Check that `adb devices` shows an emulator with status `device`. You can open `http://127.0.0.1:8765/trail` in Chrome **inside the emulator** to check forwarding. With multiple attached devices, substitute your device ID in `adb -s emulator-5554 reverse tcp:8765 tcp:8765`. Set `POLLEN_ANDROID_UDID` to the same ID in Terminal 3 before running the suite.

If Appium reports a ChromeDriver version mismatch, check `chrome://version` in the emulator. Download and unzip a matching ChromeDriver for the operating system where Appium is running. Set `POLLEN_CHROMEDRIVER` to its full path in Terminal 3 before trying again. For example, on Windows use `$env:POLLEN_CHROMEDRIVER = 'C:\tools\chromedriver.exe'` with your own path. On macOS/Linux use `export POLLEN_CHROMEDRIVER=/full/path/to/chromedriver`.

## 5. Optional: Run the Android Maestro flow

1. Start the Android emulator and prepare Chrome as in section 4. Start the demo server with `npm.cmd start` on Windows or `npm start` on macOS/Linux. In another terminal run `adb reverse tcp:8765 tcp:8765`. This flow works without an Appium server.
2. Install Java 17 or newer and Maestro CLI. Follow the installer steps for your operating system. On Windows, extract the release ZIP, add the extracted `bin` folder to your user PATH, and reopen PowerShell. Run `java -version` and `maestro --help` to check the install. [Maestro CLI installation](https://docs.maestro.dev/maestro-cli/how-to-install-maestro-cli)
3. Open a terminal in **mobile-transfer-automation** and run `maestro test trail.yaml`. The app should open in the emulator. The flow creates a sample profile and transfer, advances it, moves it to the next window, signs out, and removes the sample profile.
4. Stop the demo server with **Ctrl+C** when finished.

## 6. Optional: Run the suite in an iOS Simulator

This option requires macOS.

1. Install Xcode, open it, and complete its first launch prompts. Install an iOS Simulator runtime in Xcode's settings. Open **Simulator**, boot an iPhone, and use `xcrun simctl list devices booted` to check its exact name.
2. Run `npm install -g appium` if you have not installed Appium already. Then run `appium driver install xcuitest`, followed by `appium driver doctor xcuitest`. Resolve missing prerequisites before continuing. [XCUITest installation](https://appium.github.io/appium-xcuitest-driver/latest/setup/)
3. In that terminal run `appium --address 127.0.0.1 --port 4723` and leave it open.
4. In a second terminal in **mobile-transfer-automation**, run `npm start` and leave it open. Check that Safari inside the Simulator can open `http://127.0.0.1:8765/trail`.
5. In a third terminal in the project folder run `export POLLEN_IOS_DEVICE='iPhone 16'`, replacing the example name with your booted simulator's name. Then run `npm run test:ios`.
6. Press **Ctrl+C** in the demo server and Appium terminals when finished.

## If something gets stuck

| What you see | Check this |
| --- | --- |
| `npm.cmd` or `npm` is missing | Reopen the terminal after installing Node.js and check its version. |
| Port 8765 is already in use | Stop any manual demo server before `npm test`. For Appium or Maestro, run one copy of the manual server. |
| Test cannot connect to port 4723 | Check that the Appium server terminal is still running. |
| App opens on the computer but fails in Android Chrome | Run `adb devices` and `adb reverse tcp:8765 tcp:8765` again after the emulator has booted. |
| `package.json` or `trail.yaml` is missing | Open the terminal in **mobile-transfer-automation** and retry. |
