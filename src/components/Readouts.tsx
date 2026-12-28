import { type Voyager, stateAt } from '../lib/ephemeris'
import { duration, fixed, km } from '../lib/format'
import { useNow } from '../lib/useNow'

export function Readouts({ voyager, opened }: { voyager: Voyager; opened: number }) {
  const now = useNow(200)
  const state = stateAt(voyager, now)
  const flown = (state.speed * Math.max(0, now - opened)) / 1000
  const receding = state.earthRate >= 0

  return (
    <dl className="readouts">
      <div>
        <dt>Radio signal, one way</dt>
        <dd>{duration(state.lightSeconds)}</dd>
      </div>
      <div>
        <dt>Distance from the Sun</dt>
        <dd>{fixed(state.sunAu, 4)} au</dd>
      </div>
      <div>
        <dt>Speed, relative to the Sun</dt>
        <dd>{fixed(state.speed, 2)} km/s</dd>
      </div>
      <div>
        <dt>Flown since you opened this page</dt>
        <dd>{km(flown)} km</dd>
      </div>
      <div>
        <dt>{receding ? 'Moving away from Earth at' : 'Coming closer to Earth at'}</dt>
        <dd>{fixed(Math.abs(state.earthRate), 2)} km/s</dd>
      </div>
      <div>
        <dt>In the sky, look toward</dt>
        <dd>{voyager.constellation}</dd>
      </div>
    </dl>
  )
}
