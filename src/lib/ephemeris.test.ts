import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { coverage, data, helloAt, isCovered, lightDayKm, rangeAt, stateAt } from './ephemeris'
import { coverMarks, duration, formatMonth } from './format'

const file = (name: string) => readFileSync(`data/horizons/${name}`, 'utf8')

const table = (name: string) => {
  const text = file(name)
  return text
    .slice(text.indexOf('$$SOE') + 5, text.indexOf('$$EOE'))
    .trim()
    .split('\n')
    .map((line) => line.split(',').map(Number))
    .map((r) => ({
      time: Math.round((r[0]! - 2440587.5) * 86_400_000),
      lightSeconds: r[2]!,
      km: r[3]!,
      rate: r[4]!,
    }))
}

describe('saved Horizons files', () => {
  it('are exactly what was downloaded', () => {
    for (const source of JSON.parse(file('sources.json'))) {
      const hash = createHash('sha256').update(file(source.file)).digest('hex')
      expect(hash, source.file).toBe(source.sha256)
      expect(source.url).toContain('https://ssd.jpl.nasa.gov/api/horizons.api')
    }
  })
})

describe.each([0, 1])('voyager index %i', (i) => {
  const voyager = data.voyagers[i]!

  it('matches Horizons between the samples to within a kilometre', () => {
    const checks = table(`voyager-${i + 1}-check.txt`)
    expect(checks.length).toBeGreaterThan(20)
    for (const check of checks) {
      const state = stateAt(voyager, check.time)
      // Horizons prints Julian dates to nine decimals, which is under 0.1 ms of motion.
      expect(Math.abs(state.earthKm - check.km)).toBeLessThan(1)
      expect(Math.abs(state.earthRate - check.rate)).toBeLessThan(0.001)
      expect(Math.abs(state.lightSeconds - check.lightSeconds)).toBeLessThan(0.001)
    }
  })

  it('gives a round trip of about twice the one-way time', () => {
    const now = Date.UTC(2026, 11, 28)
    const { heard, answered } = helloAt(voyager, now)
    expect((heard - now) / 1000 / stateAt(voyager, now).lightSeconds).toBeCloseTo(1, 3)
    expect((answered - now) / 1000 / stateAt(voyager, now).lightSeconds).toBeCloseTo(2, 3)
  })
})

it('has Voyager 1 pass one light-day in November 2026', () => {
  const range = (time: number) => rangeAt(data.voyagers[0]!.earth, time).km
  expect(range(Date.UTC(2026, 10, 1))).toBeLessThan(lightDayKm)
  expect(range(Date.UTC(2026, 11, 1))).toBeGreaterThan(lightDayKm)
  expect(formatMonth(data.lightDayMonth)).toBe('November 2026')
})

it('knows where the data stops', () => {
  expect(isCovered(coverage.start - 1)).toBe(false)
  expect(isCovered(coverage.start)).toBe(true)
  expect(isCovered(coverage.end)).toBe(false)
})

it('formats durations and cover marks', () => {
  expect(duration(86_465.9)).toBe('24 h 01 min 05 s')
  expect(coverMarks(6)).toEqual([true, true, false])
})
