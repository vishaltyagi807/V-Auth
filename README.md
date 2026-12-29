<div align="center">

<img src="build/appicon.png" alt="V-Auth logo" width="120" />

# V-Auth

**Two-step verification codes on your desktop, your phone and the web.**

Works with standard authenticator QR codes · Syncs through Firebase · Every account drawn as its own banknote

<br />

![Go](https://img.shields.io/badge/Go-1.26+-00ADD8?style=for-the-badge&logo=go&logoColor=white)
![Wails](https://img.shields.io/badge/Wails-3.2-DF0000?style=for-the-badge&logo=wails&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Firebase](https://img.shields.io/badge/Firebase-Auth_|_Realtime_DB-DD2C00?style=for-the-badge&logo=firebase&logoColor=white)
![React Query](https://img.shields.io/badge/React_Query-5-FF4154?style=for-the-badge&logo=reactquery&logoColor=white)
<br />
![Linux](https://img.shields.io/badge/Linux-x64-FCC624?style=flat-square&logo=linux&logoColor=black)
![Android](https://img.shields.io/badge/Android-APK_arm64-3DDC84?style=flat-square&logo=android&logoColor=black)
[![Web](https://img.shields.io/badge/Web-vauth.varshit.dev-000000?style=flat-square&logo=vercel&logoColor=white)](https://vauth.varshit.dev)
![License](https://img.shields.io/badge/License-MIT-123F33?style=flat-square)

### 🌍 [Open the web app: vauth.varshit.dev](https://vauth.varshit.dev)

[Platforms](#-platforms) · [Get Started](#-get-started) · [Features](#-features) · [Security](#-security) · [Architecture](#%EF%B8%8F-architecture) · [Builds](#-builds) · [Troubleshooting](#-troubleshooting)

<br />

<img src="docs/accounts.png" alt="V-Auth showing six accounts, each as a coloured banknote with a live code and a timer ribbon" width="820" />

</div>

---

## 📸 Screenshots

<table>
<tr>
<td width="50%"><img src="docs/sign-in.png" alt="Sign-in screen with three sample notes fanned in front of an engraved seal" /></td>
<td width="50%"><img src="docs/add-account.png" alt="Add account dialog with QR scanning and manual entry" /></td>
</tr>
<tr>
<td align="center"><b>Sign in</b></td>
<td align="center"><b>Add an account</b></td>
</tr>
</table>

<div align="center">
<img src="docs/mobile-sign-in.png" alt="Sign-in screen on a phone" width="260" />
&nbsp;&nbsp;&nbsp;
<img src="docs/mobile-accounts.png" alt="Account list on a phone" width="260" />
</div>

---

## 🌐 Platforms

| Platform | Built with | Status |
|---|---|---|
| 🐧 **Linux** (x64) | Wails, GTK 4, WebKitGTK 6.0 | Builds |
| 🤖 **Android** (arm64) | Wails, Android WebView | Signed APK builds |
| 🌍 **Web** | Vite, Vercel | Live at [vauth.varshit.dev](https://vauth.varshit.dev) |
| 🪟 **Windows**, 🍎 **macOS**, **iOS** | Wails | Project files included, not yet built or tested |

---

## 🚀 Get Started

**Just want to use it?** Open [vauth.varshit.dev](https://vauth.varshit.dev) and create an account. The steps below are for running your own copy. Read [Security](#-security) first to see what is and isn't protected.

### 📦 1. Install the tools

- **[Go](https://go.dev/dl/) 1.26 or newer**
- **[Node.js](https://nodejs.org) 22.12 or newer**
- **[Wails 3](https://v3.wails.io)** command-line tool
- On Linux, the GTK 4 and WebKitGTK 6.0 development packages

Run `wails3 doctor` to see whether anything is missing.

### 🔥 2. Connect Firebase

1. Create a project in the [Firebase console](https://console.firebase.google.com).
2. Turn on **Authentication → Sign-in method → Email/Password**.
3. Create a **Realtime Database** and publish the [rules below](#-security).
4. Copy `frontend/.env.example` to `frontend/.env` and set `FIREBASE_API_KEY`.
5. Put the rest of your web app's config in `frontend/src/client/firebase.client.ts`.

> ⚠️ **Publish the rules before you add accounts.** They are what stops one user from reading another's data.

### ⚡ 3. Run it

```bash
wails3 dev                          # desktop app with live reload

cd frontend && npm install          # or only the web app
npm run dev
```

---

## ✨ Features

| | Feature | Description |
|---|---|---|
| 🔢 | **Standard codes** | Time-based codes with 6 to 8 digits, any period from 5 to 300 seconds, and SHA-1, SHA-256 or SHA-512. |
| 📷 | **QR setup** | Scan with the camera, choose an image, or paste a screenshot. |
| ⌨️ | **Manual setup** | Type a setup key or paste an `otpauth://` link. |
| 📋 | **Copy in one tap** | Tap a note to copy its code. |
| 🗂️ | **Extra details** | Keep up to 20 named values with each account. They stay hidden until you choose **Show**. |
| 🔎 | **Search** | Finds accounts by service, username or detail name. Hidden values are never searched. |
| ☁️ | **Sync** | Sign in on another device and your accounts are there. |
| 💵 | **Banknote design** | Each service gets its own paper colour, engraved medallion and wave pattern, drawn from its name. |
| ⏳ | **Timer ribbon** | An engraved ribbon shrinks as the code runs out and turns red for the last 5 seconds. |
| ♿ | **Reduced motion** | Decorative animation switches off when your system asks for less motion. |

Counter-based (HOTP) codes and Google Authenticator export codes are not supported.

---

## 🔒 Security

| Protected | How |
|---|---|
| ✅ Other users reading your data | Database rules limit each user to their own records |
| ✅ Malformed or unexpected data | The rules check every field and reject anything unknown |
| ❌ Someone with admin access to the Firebase project | Setup keys and extra details are **not end-to-end encrypted** |

> ⚠️ **Setup keys and extra details can be read by whoever administers the Firebase project.** Use your own project, and avoid keeping a password next to the code that protects it.

<details>
<summary><b>Realtime Database rules</b></summary>

<br />

Paste these into **Realtime Database → Rules** and choose **Publish**.

```json
{
  "rules": {
    ".read": false,
    ".write": false,
    "users": {
      "$uid": {
        ".read": "auth != null && auth.uid === $uid",
        ".write": "auth != null && auth.uid === $uid",
        "accounts": {
          "$accountId": {
            ".validate": "newData.hasChildren(['issuer', 'label', 'secret', 'algorithm', 'digits', 'period', 'createdAt'])",
            "issuer": { ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 100" },
            "label": { ".validate": "newData.isString() && newData.val().length <= 200" },
            "secret": { ".validate": "newData.isString() && newData.val().length <= 512 && newData.val().matches(/^[A-Z2-7]+$/)" },
            "algorithm": { ".validate": "newData.val() === 'SHA1' || newData.val() === 'SHA256' || newData.val() === 'SHA512'" },
            "digits": { ".validate": "newData.isNumber() && newData.val() >= 6 && newData.val() <= 8 && newData.val() % 1 === 0" },
            "period": { ".validate": "newData.isNumber() && newData.val() >= 5 && newData.val() <= 300 && newData.val() % 1 === 0" },
            "createdAt": { ".validate": "newData.isNumber() && newData.val() <= now" },
            "metadata": {
              ".validate": "newData.hasChildren()",
              "$index": {
                ".validate": "$index.matches(/^1?[0-9]$/) && newData.hasChildren(['name', 'value'])",
                "name": { ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 50" },
                "value": { ".validate": "newData.isString() && newData.val().length > 0 && newData.val().length <= 1000" },
                "$other": { ".validate": false }
              }
            },
            "$other": { ".validate": false }
          }
        },
        "$other": { ".validate": false }
      }
    }
  }
}
```

</details>

---

## 🏗️ Architecture

```mermaid
flowchart LR
    U([👤 User]) --> SHELL{Runs in}
    SHELL --> D[Desktop<br/>Wails window]
    SHELL --> M[Android<br/>WebView]
    SHELL --> W[Browser<br/>Vercel]

    D --> UI[React UI]
    M --> UI
    W --> UI

    UI --> Q[React Query hooks]
    Q --> S[Services]
    S --> A[(Firebase Auth)]
    S --> DB[(Realtime Database<br/>+ rules)]

    UI --> OTP[Code generator<br/>on the device]
    UI --> QR[QR reader<br/>on the device]
```

**Key design decisions**

- **One interface everywhere.** Desktop, Android and web share the same React code. Go only opens the window.
- **Codes are made on the device.** Firebase stores accounts but never generates a code. QR images are read locally too.
- **React Query owns server data.** Every change refreshes the list, and signing out clears it from memory.
- **No popup sign-in helper.** Firebase's default setup loads a Google script that leaves WebKit windows blank, so only what email sign-in needs is started.

---

## 📦 Builds

| Target | Command | Output |
|---|---|---|
| 🐧 Desktop | `wails3 build` | `bin/v-auth` |
| 🤖 Android, release APK | `wails3 task android:package` | `bin/v-auth.apk` |
| 🤖 Android, on a connected phone | `wails3 task android:run:device` | Installs and opens the app |
| 🌍 Web | `npm run build` in `frontend/` | `frontend/dist/` |

### 🤖 Android

You need the Android SDK and NDK, plus **JDK 21**. Gradle looks for JDK 21 by itself, even if your default Java is newer.

To sign releases with your own key, copy the example file and fill it in:

```bash
cp .env.example .env
```

| Setting | Meaning |
|---|---|
| `ANDROID_KEYSTORE_FILE` | Path to the keystore: absolute, from `~/`, or relative to the project |
| `ANDROID_KEYSTORE_PASSWORD` | Keystore password |
| `ANDROID_KEY_ALIAS` | Name of the key inside the keystore |
| `ANDROID_KEY_PASSWORD` | Password of that key |

Without these, release builds use Android's debug key, which the Play Store does not accept.

### 🌍 Vercel

The live site, [vauth.varshit.dev](https://vauth.varshit.dev), runs on Vercel. To host your own copy, import the repository and set **Root Directory** to `frontend`. Then add `FIREBASE_API_KEY` under **Environment Variables**. `vercel.json` holds the rest.

---

## 🧑‍💻 Development

To work without touching live data, run the app against the [Firebase emulators](https://firebase.google.com/docs/emulator-suite) for Auth (port 9099) and Realtime Database (port 9000):

```bash
cd frontend
VITE_USE_EMULATORS=true npm run dev
```

### 📁 Project Structure

```
V-Auth/
├── main.go                  # opens the desktop or mobile window
├── Taskfile.yml             # build commands
├── .env.example             # Android signing settings
├── build/                   # icons and packaging for each platform
├── docs/                    # screenshots
└── frontend/
    ├── .env.example         # Firebase API key
    ├── vercel.json          # web hosting
    ├── bindings/            # generated by Wails, needed to build
    └── src/
        ├── client/          # Firebase and React Query setup
        ├── service/         # sign-in and account storage
        ├── hooks/           # React Query hooks, clock, current user
        ├── lib/             # codes, QR reading, engraved patterns
        ├── components/      # notes, dialogs, seal, scanner
        └── pages/           # sign-in and accounts
```

---

## 🩺 Troubleshooting

| Problem | What to do |
|---|---|
| "The database refused this request" | Publish the [database rules](#-security). |
| "Email sign-in isn't turned on" | Turn on Email/Password in Firebase Authentication. |
| Codes are rejected | Set your device clock to update automatically. Codes depend on the exact time. |
| Camera doesn't open | Allow camera access, or use **Choose QR image**. On the web, the camera needs HTTPS. |
| `Unsupported class file major version` | Install JDK 21. Gradle can't run on the newest Java versions. |
| `adb` shows `no permissions` | Add a udev rule for your phone, then run `adb kill-server` and reconnect it. |

---

## 🛠️ Tech Stack

<table>
<tr>
<td valign="top" width="50%">

**App shell**
- Go 1.26
- Wails 3
- GTK 4 and WebKitGTK 6.0 on Linux
- Gradle and Android WebView

</td>
<td valign="top" width="50%">

**Frontend**
- React 18, TypeScript and Vite
- TanStack React Query and React Router
- Firebase Auth and Realtime Database
- `otpauth` for codes, `jsQR` for scanning
- Plain CSS with the Archivo typeface

</td>
</tr>
</table>

---

## 📄 License

V-Auth is released under the [MIT License](LICENSE).

<div align="center">
<br />

Made with ❤️ by **Varshit Tyagi**

⭐ Star this repo if you find it useful!

</div>
