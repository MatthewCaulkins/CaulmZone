'use client'

import './Clouds.scss'

export function Clouds() {
  return (
    <div className="parallax-scene__clouds" aria-hidden="true">
      <div className="clouds__layer clouds__layer--high" />
      <div className="clouds__layer clouds__layer--middle" />
      <div className="clouds__layer clouds__layer--low" />
    </div>
  )
}
