import { data, lightDayKm, rangeAt, stateAt } from '../lib/ephemeris'
import { fixed } from '../lib/format'
import { useNow } from '../lib/useNow'

// The drawing is in au, with the Sun at the origin and the planets' plane along y = 0.
const VIEW = { left: -8, top: -116, width: 194, height: 228 }
const place = (x: number, y: number) => ({
  left: `${((x - VIEW.left) / VIEW.width) * 100}%`,
  top: `${((y - VIEW.top) / VIEW.height) * 100}%`,
})

const point = (radius: number, degrees: number) => {
  const angle = (degrees * Math.PI) / 180
  return { x: radius * Math.cos(angle), y: -radius * Math.sin(angle) }
}

function arc(radius: number, above: number, below: number) {
  const from = point(radius, above)
  const to = point(radius, -below)
  return `M${from.x} ${from.y}A${radius} ${radius} 0 0 1 ${to.x} ${to.y}`
}

export function Map() {
  const now = useNow(60_000)
  const neptune = rangeAt(data.neptune, now).km / data.kmPerAu
  const lightDay = lightDayKm / data.kmPerAu
  const crafts = data.voyagers.map((voyager) => {
    const { sunAu, latitude } = stateAt(voyager, now)
    return { name: voyager.name, latitude, sunAu, ...point(sunAu, latitude) }
  })
  // The light-day line stops at the higher Voyager, which leaves room for its label.
  const highest = Math.max(...crafts.map((c) => c.latitude))

  return (
    <figure className="map">
      <div className="map-drawing">
        <svg
          viewBox={`${VIEW.left} ${VIEW.top} ${VIEW.width} ${VIEW.height}`}
          role="img"
          aria-label="Side view of the solar system. Voyager 1 is far above the plane of the planets, Voyager 2 far below it, both well beyond Neptune."
        >
          <path className="dashed" d={`M0 0H${VIEW.left + VIEW.width}`} />
          <path className="thin" d={arc(neptune, 60, 60)} />
          <path className="dashed" d={arc(lightDay, highest, 42)} />
          {crafts.map((c) => (
            <g key={c.name}>
              <path className="path" d={`M0 0L${c.x} ${c.y}`} />
              <circle className="craft" cx={c.x} cy={c.y} r="2.4" />
            </g>
          ))}
          <circle className="sun" r="3.2" />
        </svg>
        {crafts.map((c) => (
          <p
            key={c.name}
            className={c.latitude > 0 ? 'map-label craft-label above' : 'map-label craft-label below'}
            style={place(c.x - 6, c.y)}
          >
            <strong>{c.name}</strong>
            <span>
              {fixed(Math.abs(c.latitude), 1)}° {c.latitude > 0 ? 'above' : 'below'} the plane
            </span>
          </p>
        ))}
        <p className="map-label sun-label" style={place(0, 5)}>
          Sun
        </p>
        <p className="map-label" style={place(neptune + 3, 1)}>
          Neptune’s distance
        </p>
        <p className="map-label end" style={place(lightDay - 3, 1)}>
          One light-day
        </p>
      </div>
      <figcaption>
        Seen from the side, with the Sun at the left and the plane of the planets running straight
        across. Distances from the Sun and angles to the plane are to scale. Each Voyager is drawn in
        its own upright slice, so the angle between the two is not. The light-day is measured from
        Earth, which at this scale sits inside the Sun’s dot.
      </figcaption>
    </figure>
  )
}
