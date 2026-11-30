<div align="center">

<img src="assets/icon.svg" alt="Clivo icon: a crosshair with a green bubble" width="112" height="112">

# Clivo

**A tiny inclinometer and spirit level for Android.**

Lay it flat for a bubble level. Stand it on an edge for an angle gauge.

![Android 5.0+](https://img.shields.io/badge/Android-5.0%2B-3ddc84?logo=android&logoColor=white)
![Size](https://img.shields.io/badge/size-16%20KB-1f2937)
![Permissions](https://img.shields.io/badge/permissions-none-1f2937)
![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)

[**Download**](https://narl3y.bid/app/clivo) · [Use it in your browser](https://apps.narl3y.bid/clivo/) · [Features](#features) · [How to use](#how-to-use) · [Build](#build-from-source)

</div>

---

Clivo turns your phone into a precise level. It reads the gravity sensor, smooths out the
jitter, and turns **green** the moment you're level. There are no ads, no permissions and no
internet access: the whole app is about **16 KB**.

## Features

| | |
|---|---|
| 🫧 **Bubble level** | Lay the phone flat: X and Y tilt plus the total tilt, in degrees. The bubble floats toward the raised side. |
| 📐 **Angle gauge** | Stand the phone on any edge to measure a slope. A plumb line always shows true level. |
| 🟢 **Turns green** | Within 0.5° of level, on either gauge. |
| 🎯 **Calibrate** | Tap on a surface you know is level; long-press to reset. Calibration is saved for both modes. |
| ✋ **Hold** | Freeze the reading, then move the phone to read it. |
| 🔆 **Screen stays on** | While you measure. |
| 🔒 **Private** | No permissions, no ads, no analytics, no network access. |

## Download

**[Get Clivo from narl3y.bid](https://narl3y.bid/app/clivo)**: the APK, its SHA-256 checksum, and a step-by-step guide.
Requires **Android 5.0** or newer.

1. Download **Inclinometer.apk** on your phone.
2. Open it and allow **Install unknown apps** when Android asks.

### No Android? Use Clivo Web

The same level runs in any phone or tablet browser, iPhone included: **[apps.narl3y.bid/clivo](https://apps.narl3y.bid/clivo/)**.
Nothing to install, nothing uploaded, and it works offline once added to your home screen.
Its source is on the [`clivoweb`](../../tree/clivoweb) branch.

## How to use

* **Flat:** lay the phone on the surface. Center the bubble until it turns green.
* **On an edge:** hold the phone's long or short edge against the surface. The big number is how far
  you are from level or plumb.
* **Calibrate:** phones aren't perfectly flat on the back. Put the phone on a surface you know is level
  and tap **Calibrate**. Do it once flat and once on an edge. Long-press **Calibrate** to reset.

## Build from source

The full Android project is in **Clivo-source.zip**. It needs JDK 17 or newer and the Android SDK
(platform 34):

```sh
unzip Clivo-source.zip
cd Clivo
./gradlew assembleRelease
```

The APK is written to `app/build/outputs/apk/release/`.

## License

[GPL-3.0](LICENSE)
