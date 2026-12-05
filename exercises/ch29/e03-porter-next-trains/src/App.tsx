import { NextTrains } from '@larkspur/next-trains'
import { useState } from 'react'

export function App() {
  const [station] = useState('Larkspur Quay')
  return (
    <>
      <h1>{station}</h1>
      <NextTrains times={['07:15', '08:45', '10:15', '11:45']} />
    </>
  )
}
