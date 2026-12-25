# Notes on the code

`plate.py` reads `sky.json`: the stars to magnitude 4.6 above the horizon at 03:00 UTC on 26 December 2026
(8 pm on 25 December in Colorado), seen from latitude 38.10 N, longitude 105.33 W, 2,700 m, with each star's
name, Bayer letter, constellation, magnitude, colour index, altitude, azimuth, distance in light years and
Hipparcos number. It was made from the HYG star database, version 4.1 (astronexus, on GitHub), with PyEphem
for the positions. The file itself is not included here; it is a short extract of HYG, which carries its own
licence, and is quick to rebuild from the catalogue.

`silent_night.py` and `synth.py` make the film's music: Silent Night (Franz Xaver Gruber, 1818, public domain),
arranged for a synthesised music box and pad. Run `python3 silent_night.py 51.5 1.2 0.33 silent_night.wav`.
