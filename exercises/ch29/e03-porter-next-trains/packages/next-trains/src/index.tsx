import { useState } from 'react'

/** The next trains, two at first, with a button to show the rest. */
export function NextTrains({ times }: { times: string[] }) {
  const [shown, setShown] = useState(2)
  return (
    <div className="next-trains">
      <ul>
        {times.slice(0, shown).map((time) => (
          <li key={time}>{time}</li>
        ))}
      </ul>
      {shown < times.length && <button onClick={() => setShown(times.length)}>Show all</button>}
    </div>
  )
}
