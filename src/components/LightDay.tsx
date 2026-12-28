import { data, helloAt, lightDayKm, stateAt } from '../lib/ephemeris'
import { formatDayAndTime, formatMonth, km } from '../lib/format'
import { useNow } from '../lib/useNow'

export function LightDay() {
  const now = useNow(200)
  const [one, two] = data.voyagers.map((voyager) => ({
    past: stateAt(voyager, now).earthKm - lightDayKm,
    ...helloAt(voyager, now),
  }))

  return (
    <section className="light-day">
      <h2>One light-day away</h2>
      <p>
        Voyager 1 passed one light-day from Earth in {formatMonth(data.lightDayMonth)}. Since then,
        even a radio signal, which travels at the speed of light, has needed more than a full day to
        get there.
      </p>
      <dl className="gaps">
        <div>
          <dt>Voyager 1 is past that line by</dt>
          <dd>{km(one!.past)} km</dd>
        </div>
        <div>
          <dt>Voyager 2 still has to go</dt>
          <dd>{km(-two!.past)} km</dd>
        </div>
      </dl>
      <h3>If you said hello now</h3>
      <table>
        <thead>
          <tr>
            <td />
            <th scope="col">It hears you</th>
            <th scope="col">You hear back</th>
          </tr>
        </thead>
        <tbody>
          {[one!, two!].map((hello, i) => (
            <tr key={data.voyagers[i]!.name}>
              <th scope="row">{data.voyagers[i]!.name}</th>
              <td>{formatDayAndTime(hello.heard)}</td>
              <td>{formatDayAndTime(hello.answered)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
