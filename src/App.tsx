import { useState } from 'react'
import cover from './assets/golden-record-cover.jpg'
import { Counter } from './components/Counter'
import { LightDay } from './components/LightDay'
import { Map } from './components/Map'
import { Readouts } from './components/Readouts'
import { coverage, data, isCovered } from './lib/ephemeris'
import { formatClock, formatDate } from './lib/format'
import { useNow } from './lib/useNow'

export function App() {
  const [opened] = useState(() => Date.now())
  const now = useNow(1000)

  return (
    <>
      <header>
        <h1>Where both Voyagers are right now</h1>
        <p className="clock">
          <span>{formatDate(now)}</span> <span>{formatClock(now)} UTC</span>
        </p>
      </header>

      <main>
        {isCovered(now) ? (
          <>
            <div className="crafts">
              {data.voyagers.map((voyager) => (
                <section key={voyager.name} className="craft-panel">
                  <h2>{voyager.name}</h2>
                  <Counter voyager={voyager} />
                  <Readouts voyager={voyager} opened={opened} />
                </section>
              ))}
            </div>
            <div className="where">
              <Map />
              <LightDay />
            </div>
          </>
        ) : (
          <p className="no-data">
            The saved positions cover {formatDate(coverage.start)} to {formatDate(coverage.end)}, and
            your device’s clock is outside that. Check the clock, or update the data.
          </p>
        )}

        <section className="cover">
          <img
            src={cover}
            width="1000"
            height="1000"
            loading="lazy"
            alt="The gold cover of the Voyager Golden Record, engraved with diagrams and rows of small upright strokes and dashes."
          />
          <div>
            <h2>The marks under the distances</h2>
            <p>
              Each Voyager carries a Golden Record, and its cover writes numbers in binary: an upright
              stroke is a one, a dash is a zero. You can see them all over the engraving.
            </p>
            <p>
              The row of marks under each counter is the same distance written that way. The right-hand
              end changes fastest.
            </p>
          </div>
        </section>
      </main>

      <footer>
        <h2>Where the numbers come from</h2>
        <p>
          Every number here comes from{' '}
          <a href="https://ssd.jpl.nasa.gov/horizons/">NASA JPL Horizons</a>, downloaded on{' '}
          {formatDate(Date.parse(data.retrieved))} and saved with the site. Your browser works out the
          values between the saved samples, using your device’s clock.
        </p>
        <p>
          These are predictions, not live tracking. JPL bases both paths on tracking data that ended in{' '}
          {data.trackingEnded}, so the last digits show the motion, not a measured position. The saved
          data runs until {formatDate(coverage.end)}.
        </p>
      </footer>
    </>
  )
}
