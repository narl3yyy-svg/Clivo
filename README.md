<div align="center">

<img src="web/icon.svg" alt="Clivo icon: a crosshair with a green bubble" width="96" height="96">

# Clivo Web

**A spirit level and angle gauge in your phone's browser.**

The web version of [Clivo](https://narl3y.bid/app/clivo). Nothing to install, nothing uploaded.

**[Open Clivo Web →](https://apps.narl3y.bid/clivo/)**

</div>

---

## What it does

* **Bubble level.** Lay the phone flat: the bubble shows the X and Y tilt and the total tilt, in degrees.
* **Angle gauge.** Stand the phone on any edge to measure a slope. The plumb line always shows true level.
* **Turns green** when level, within 0.5°.
* **Calibrate** on any surface you know is level; long-press to reset. The calibration is remembered.
* **Hold** freezes the reading so you can read it after moving the phone.
* **Keeps the screen on** while you measure.

It uses the same readings, smoothing, tolerances and calibration as the Android app.

## Private by design

Clivo reads your phone's motion sensor inside the page. Nothing is sent anywhere, there are no ads
and no trackers, and it works offline once loaded. Add it to your home screen to use it like an app.

## Good to know

* It needs a phone or tablet with a motion sensor. On a computer it shows a QR code to open it on your phone.
* iPhone and some browsers ask for motion access the first time: tap **Start**, then **Allow**.
* For the best reading, turn on rotation lock (portrait), or install it to your home screen, which keeps it upright.

## Run it yourself

`web/` is a static site with no dependencies and no build step. Serve it over HTTPS (motion sensors
need a secure page), for example with any static host, or locally:

```bash
python3 -m http.server -d web 8000
```

## License

[GPL-3.0](LICENSE), like [Clivo](https://narl3y.bid/app/clivo).
