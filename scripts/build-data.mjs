// Turns the saved Horizons tables into src/data/voyagers.json. Works offline.
// Run with: npm run data:build
import { readFileSync, writeFileSync } from 'node:fs'

const DIR = new URL('../data/horizons/', import.meta.url)
const read = (name) => readFileSync(new URL(`${name}.txt`, DIR), 'utf8')

const DAY_MS = 86_400_000
const UNIX_EPOCH_JD = 2440587.5
const jdToMs = (jd) => Math.round((jd - UNIX_EPOCH_JD) * DAY_MS)
const round = (value, digits) => Number(value.toFixed(digits))

const rows = (text) =>
  text
    .slice(text.indexOf('$$SOE') + 5, text.indexOf('$$EOE'))
    .trim()
    .split('\n')
    .map((line) => line.split(',').map((cell) => cell.trim()))

function series(name) {
  const table = rows(read(name)).map((r) => {
    const [rr, rg, lt] = [r.at(-2), r.at(-3), r.at(-4)].map(Number)
    return { t: jdToMs(Number(r[0])), lt, rg, rr, state: r.slice(2, -4).map(Number) }
  })
  const step = table[1].t - table[0].t
  table.forEach((row, i) => {
    if (row.t !== table[0].t + i * step) throw new Error(`${name}: uneven step at row ${i}`)
  })
  return { start: table[0].t, step, table }
}

const pack = ({ start, step, table }) => ({
  start,
  step,
  km: table.map((r) => round(r.rg, 3)),
  kmPerSecond: table.map((r) => round(r.rr, 8)),
})

const packSun = (s) => ({
  ...pack(s),
  speed: s.table.map(({ state }) => round(Math.hypot(...state.slice(3)), 6)),
  // Angle above (+) or below (-) the ecliptic, the plane the planets move in.
  latitude: s.table.map(({ state, rg }) => round((Math.asin(state[2] / rg) * 180) / Math.PI, 5)),
})

const CONSTELLATIONS = { Oph: 'Ophiuchus', Pav: 'Pavo' }
function constellation(name) {
  const found = new Set(rows(read(name)).map((r) => r.find((c) => /^[A-Z][A-Za-z]{2}$/.test(c))))
  const [code] = found
  if (found.size !== 1 || !CONSTELLATIONS[code]) throw new Error(`${name}: ${[...found]}`)
  return CONSTELLATIONS[code]
}

const fromEarth = [series('voyager-1-from-earth'), series('voyager-2-from-earth')]
const first = fromEarth[0].table[0]
const firstInAu = Number(rows(read('voyager-1-from-earth-au'))[0][3])
const kmPerLightSecond = first.rg / first.lt

const crossing = fromEarth[0].table.findIndex((r) => r.lt >= DAY_MS / 1000)
if (crossing < 1) throw new Error('Voyager 1 does not cross one light-day in this data')
const lightDayMonth = new Date(fromEarth[0].table[crossing - 1].t).toISOString().slice(0, 7)

const trackingEnded = [1, 2].map(
  (n) => read(`voyager-${n}-from-earth`).match(/no new tracking data possible since (\d{4})/)[1],
)
if (trackingEnded[0] !== trackingEnded[1]) throw new Error('tracking ends in different years')

const sources = JSON.parse(readFileSync(new URL('sources.json', DIR), 'utf8'))

const data = {
  retrieved: sources[0].retrieved.slice(0, 10),
  trackingEnded: trackingEnded[0],
  lightDayMonth,
  kmPerLightSecond: round(kmPerLightSecond, 6),
  kmPerAu: round(first.rg / firstInAu, 3),
  neptune: pack(series('neptune-from-sun')),
  voyagers: [1, 2].map((n) => ({
    name: `Voyager ${n}`,
    constellation: constellation(`voyager-${n}-constellation`),
    earth: pack(fromEarth[n - 1]),
    sun: packSun(series(`voyager-${n}-from-sun`)),
  })),
}

writeFileSync(new URL('../src/data/voyagers.json', import.meta.url), JSON.stringify(data) + '\n')

const later = fromEarth[0].table.slice(crossing).map((r) => r.lt)
console.log({
  lightDayMonth,
  kmPerLightSecond: data.kmPerLightSecond,
  kmPerAu: data.kmPerAu,
  shortestLightTimeAfterCrossing: Math.min(...later),
})
