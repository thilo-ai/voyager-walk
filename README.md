# voyager-walk

One page that shows where Voyager 1 and Voyager 2 are right now, with live counters.
React, TypeScript and Vite. Frontend only: the browser contacts no outside service.

```sh
npm install
npm run dev      # local development
npm test         # checks the counters against extra Horizons points
npm run build    # type-check and build into dist/
```

## Where the numbers come from

Every measurement on the page comes from [NASA JPL Horizons](https://ssd.jpl.nasa.gov/horizons/).

- `data/horizons/*.txt`: the answers from Horizons, saved unchanged.
- `data/horizons/sources.json`: for each file, the exact request URL, download time and SHA-256.
- `src/data/voyagers.json`: what the page reads, built from those files. Do not edit it by hand.

The length of the au and the speed of light are also taken from those tables, as is the month
Voyager 1 passed one light-day from Earth.

Between samples the page interpolates using the distance and range-rate Horizons gives. The tests
compare this with separate Horizons points that fall between the samples; they agree to within 1 km.
That is agreement with JPL's prediction, not the accuracy of the prediction itself: JPL's paths rest
on tracking data that ended in 1992.

The saved data ends in late December 2029. After that the page says so instead of guessing. To
extend it, change `START` and `STOP` in `scripts/fetch-horizons.mjs` and run:

```sh
npm run data:fetch   # downloads one table at a time, then rebuilds src/data/voyagers.json
```

`START` has to stay before Voyager 1's light-day crossing in November 2026.

## License

The code is under the [MIT License](LICENSE). It does not cover `src/assets/golden-record-cover.jpg`,
a photo of the Voyager Golden Record cover, or the National Park typeface (SIL Open Font License 1.1).
