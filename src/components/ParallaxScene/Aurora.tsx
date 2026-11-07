'use client'

import './Aurora.scss'

export function Aurora() {
  return (
    <div className="parallax-scene__aurora" aria-hidden="true">
      <div className="aurora__curtain aurora__curtain--one" />
      <div className="aurora__curtain aurora__curtain--two" />
      <div className="aurora__curtain aurora__curtain--three" />
    </div>
  )
}
