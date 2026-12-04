import { addMinutes, format } from 'date-fns'
import { useEffect, useState } from 'react'

const SERVICES = [
  { in: 4, to: 'Bramble Junction', platform: 1 },
  { in: 19, to: 'Saltmarsh Halt', platform: 2 },
  { in: 33, to: 'Gullwing Cove', platform: 1 },
]

export function Board() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(timer)
  }, [])
  return (
    <table className="board">
      <tbody>
        {SERVICES.map((s) => (
          <tr key={s.to}>
            <td>{format(addMinutes(now, s.in), 'HH:mm')}</td>
            <td>{s.to}</td>
            <td>{s.platform}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
