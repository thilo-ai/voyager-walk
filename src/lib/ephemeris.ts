import raw from '../data/voyagers.json'

export interface Series {
  /** Time of the first sample, in Unix milliseconds. */
  start: number
  /** Time between samples, in milliseconds. */
  step: number
  km: number[]
  kmPerSecond: number[]
}

export interface SunSeries extends Series {
  speed: number[]
  latitude: number[]
}

export interface Voyager {
  name: string
  constellation: string
  earth: Series
  sun: SunSeries
}

export interface VoyagerData {
  retrieved: string
  trackingEnded: string
  lightDayMonth: string
  kmPerLightSecond: number
  kmPerAu: number
  neptune: Series
  voyagers: Voyager[]
}

export const data: VoyagerData = raw

const SECONDS_PER_DAY = 86_400
export const lightDayKm = data.kmPerLightSecond * SECONDS_PER_DAY

export const lastSample = (s: Series) => s.start + (s.km.length - 1) * s.step

/** The stretch of time that every table covers. */
const all = data.voyagers.flatMap((v): Series[] => [v.earth, v.sun]).concat(data.neptune)
export const coverage = {
  start: Math.max(...all.map((s) => s.start)),
  end: Math.min(...all.map(lastSample)),
}

export const isCovered = (time: number) => time >= coverage.start && time < coverage.end

function locate(s: Series, time: number) {
  const position = (time - s.start) / s.step
  const index = Math.min(Math.max(Math.floor(position), 0), s.km.length - 2)
  return { index, u: position - index }
}

/**
 * Distance and its rate of change at any moment. Horizons gives both at each sample,
 * so a cubic Hermite curve passes through every sample with the right slope.
 */
export function rangeAt(s: Series, time: number) {
  const { index, u } = locate(s, time)
  const seconds = s.step / 1000
  const p0 = s.km[index]!
  const p1 = s.km[index + 1]!
  const m0 = s.kmPerSecond[index]! * seconds
  const m1 = s.kmPerSecond[index + 1]! * seconds
  const rise = p1 - p0
  const c2 = 3 * rise - 2 * m0 - m1
  const c3 = m0 + m1 - 2 * rise
  return {
    km: p0 + u * (m0 + u * (c2 + u * c3)),
    kmPerSecond: (m0 + u * (2 * c2 + u * 3 * c3)) / seconds,
  }
}

function linear(values: number[], s: Series, time: number) {
  const { index, u } = locate(s, time)
  return values[index]! * (1 - u) + values[index + 1]! * u
}

export function stateAt(voyager: Voyager, time: number) {
  const earth = rangeAt(voyager.earth, time)
  const sun = rangeAt(voyager.sun, time)
  return {
    earthKm: earth.km,
    earthRate: earth.kmPerSecond,
    lightSeconds: earth.km / data.kmPerLightSecond,
    sunAu: sun.km / data.kmPerAu,
    speed: linear(voyager.sun.speed, voyager.sun, time),
    latitude: linear(voyager.sun.latitude, voyager.sun, time),
  }
}

/** When a radio message sent at `time` arrives, and when an immediate answer is back. */
export function helloAt(voyager: Voyager, time: number) {
  const delay = (t: number) => (rangeAt(voyager.earth, t).km / data.kmPerLightSecond) * 1000
  let heard = time + delay(time)
  heard = time + delay(heard)
  return { heard, answered: heard + delay(heard) }
}
