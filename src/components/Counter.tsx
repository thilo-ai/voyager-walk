import { type Voyager, rangeAt } from '../lib/ephemeris'
import { coverMarks, km } from '../lib/format'
import { useNow } from '../lib/useNow'

const SLOT = 12
const HEIGHT = 14

/** The live distance, in digits and in the notation engraved on the Golden Record's cover. */
export function Counter({ voyager }: { voyager: Voyager }) {
  const distance = rangeAt(voyager.earth, useNow(60)).km
  const text = km(distance)
  const marks = coverMarks(distance)
  const path = marks
    .map((upright, i) => {
      const x = i * SLOT
      return upright ? `M${x + SLOT / 2} 1V${HEIGHT - 1}` : `M${x + 2.5} ${HEIGHT / 2}H${x + SLOT - 2.5}`
    })
    .join('')

  return (
    <div className="counter">
      <p className="digits">
        <span aria-hidden="true">
          {text.split('').map((char, i) => (
            <span key={text.length - i} className={char === ',' ? 'comma' : 'digit'}>
              {char}
            </span>
          ))}
        </span>
        <span className="sr-only">{text}</span>
      </p>
      <p className="unit">kilometres from Earth</p>
      <svg className="marks" viewBox={`0 0 ${marks.length * SLOT} ${HEIGHT}`} aria-hidden="true">
        <path d={path} />
      </svg>
    </div>
  )
}
