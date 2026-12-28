// Downloads every Horizons table the site uses, strictly one request at a time,
// and saves each answer verbatim in data/horizons/ next to a record of its source.
// Run with: npm run data:fetch
import { createHash } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'

const API = 'https://ssd.jpl.nasa.gov/api/horizons.api'
const OUT = new URL('../data/horizons/', import.meta.url)
const PAUSE_MS = 1500

const START = '2026-Nov-01'
const STOP = '2030-Jan-01'
const EARTH = '500@399'
const SUN = '500@10'

const vectors = (target, center, step, extra = {}) => ({
  COMMAND: target,
  EPHEM_TYPE: 'VECTORS',
  CENTER: center,
  START_TIME: START,
  STOP_TIME: STOP,
  STEP_SIZE: step,
  TIME_TYPE: 'UT',
  OUT_UNITS: 'KM-S',
  REF_PLANE: 'ECLIPTIC',
  VEC_TABLE: '6',
  CSV_FORMAT: 'YES',
  ...extra,
})

const sky = (target) => ({
  COMMAND: target,
  EPHEM_TYPE: 'OBSERVER',
  CENTER: EARTH,
  START_TIME: START,
  STOP_TIME: STOP,
  STEP_SIZE: '10 d',
  QUANTITIES: '29',
  CSV_FORMAT: 'YES',
})

const REQUESTS = [
  ['voyager-1-from-earth', 'Voyager 1: distance, light-time and range-rate from Earth, daily', vectors('-31', EARTH, '1 d')],
  ['voyager-2-from-earth', 'Voyager 2: distance, light-time and range-rate from Earth, daily', vectors('-32', EARTH, '1 d')],
  ['voyager-1-from-sun', 'Voyager 1: position and velocity from the Sun, every 10 days', vectors('-31', SUN, '10 d', { VEC_TABLE: '3' })],
  ['voyager-2-from-sun', 'Voyager 2: position and velocity from the Sun, every 10 days', vectors('-32', SUN, '10 d', { VEC_TABLE: '3' })],
  ['neptune-from-sun', 'Neptune: distance from the Sun, every 10 days (scale of the map)', vectors('899', SUN, '10 d')],
  ['voyager-1-constellation', 'Voyager 1: constellation as seen from Earth, every 10 days', sky('-31')],
  ['voyager-2-constellation', 'Voyager 2: constellation as seen from Earth, every 10 days', sky('-32')],
  ['voyager-1-from-earth-au', 'Voyager 1: the first distances again in au, which fixes the length of the au in km', vectors('-31', EARTH, '1 d', { STOP_TIME: '2026-Nov-03', OUT_UNITS: 'AU-D' })],
  // Never shown on the page. The tests compare the live counters with these.
  ['voyager-1-check', 'Voyager 1: distances from Earth at times between the daily samples, for the tests', vectors('-31', EARTH, '1117 h', { START_TIME: '2026-Nov-03 11:43' })],
  ['voyager-2-check', 'Voyager 2: distances from Earth at times between the daily samples, for the tests', vectors('-32', EARTH, '1117 h', { START_TIME: '2026-Nov-03 11:43' })],
]

const sources = []
await mkdir(OUT, { recursive: true })

for (const [name, description, params] of REQUESTS) {
  const query = new URLSearchParams({ format: 'json', OBJ_DATA: "'YES'", MAKE_EPHEM: "'YES'" })
  for (const [key, value] of Object.entries(params)) query.set(key, `'${value}'`)
  const url = `${API}?${query}`

  // Awaited inside the loop on purpose: JPL asks for one request at a time.
  const response = await fetch(url, { signal: AbortSignal.timeout(120_000) })
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status}`)
  const body = await response.json()
  if (body.error || !body.result?.includes('$$SOE')) {
    throw new Error(`${name}: no table in the answer\n${body.error ?? body.result}`)
  }

  const file = `${name}.txt`
  await writeFile(new URL(file, OUT), body.result)
  sources.push({
    file,
    description,
    source: body.signature.source,
    apiVersion: body.signature.version,
    retrieved: new Date().toISOString(),
    sha256: createHash('sha256').update(body.result).digest('hex'),
    url,
  })
  console.log(`saved ${file} (${body.result.length} bytes)`)
  await new Promise((resolve) => setTimeout(resolve, PAUSE_MS))
}

await writeFile(new URL('sources.json', OUT), JSON.stringify(sources, null, 2) + '\n')
