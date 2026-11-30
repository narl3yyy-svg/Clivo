<div align="center">

<img src="web/icon.svg" alt="Clivo icon: a crosshair with a green bubble" width="112" height="112">

# Clivo Web

**A spirit level and angle gauge in your phone's browser.**

The web version of [Clivo](https://narl3y.bid/app/clivo). Any phone, iPhone included. Nothing to install.

![Phones and tablets](https://img.shields.io/badge/runs%20on-any%20phone%20browser-4dd0e1)
![No dependencies](https://img.shields.io/badge/dependencies-none-1f2937)
![Offline](https://img.shields.io/badge/works-offline-1f2937)
![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)

[**Open Clivo Web**](https://apps.narl3y.bid/clivo/) · [Features](#features) · [How to use](#how-to-use) · [Run it yourself](#run-it-yourself)

</div>

---

Clivo Web is the [Clivo](https://narl3y.bid/app/clivo) Android app, rebuilt for the browser with the
same readings, smoothing, 0.5° level tolerance, calibration and colours. It reads your phone's motion
sensor inside the page: **nothing is uploaded**, and once added to your home screen it opens offline,
like an app.

## Features

| | |
|---|---|
| 🫧 **Bubble level** | Lay the phone flat: X and Y tilt plus the total tilt, in degrees. |
| 📐 **Angle gauge** | Stand the phone on any edge to measure a slope. A plumb line always shows true level. |
| 🟢 **Turns green** | Within 0.5° of level, on either gauge. |
| 🎯 **Calibrate** | Tap on a surface you know is level; long-press to reset. Remembered on the device. |
| ✋ **Hold** | Freeze the reading, then move the phone to read it. |
| 🔆 **Screen stays on** | While you measure. |
| 📲 **Installable** | Add to Home Screen: opens offline and stays upright. |
| 💻 **On a computer** | Shows a QR code to open it on your phone. |

## How to use

1. Open **[apps.narl3y.bid/clivo](https://apps.narl3y.bid/clivo/)** on your phone.
2. Tap **Start** and allow motion access if asked (iPhone asks once).
3. Lay the phone flat for the bubble level, or stand it on an edge for the angle gauge.
4. **Calibrate** on a known level surface, once flat and once on an edge. Long-press to reset.

> **Tip:** turn on rotation lock (portrait), or add Clivo to your home screen, for the steadiest reading.

## Run it yourself

`web/` is a static site: plain HTML, CSS and JavaScript, with no dependencies and no build step.
Motion sensors only work on secure pages, so serve it over HTTPS (any static host works), or
locally for testing:

```bash
python3 -m http.server -d web 8000
```

```
web/
├── index.html
├── css/app.css
├── js/app.js      the level: sensor, smoothing, calibration, drawing
├── js/qr.js       QR code for opening it on a phone
├── sw.js          offline support
└── manifest.webmanifest
```

## License

[GPL-3.0](LICENSE), like [Clivo](https://narl3y.bid/app/clivo).
