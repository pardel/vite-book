import { NextTrains } from '@northern-heights/next-trains'
import { useState } from 'react'

export function App() {
  const [station] = useState('Finsbury Park')
  return (
    <>
      <h1>{station}</h1>
      <NextTrains times={['07:15', '08:45', '10:15', '11:45']} />
    </>
  )
}
