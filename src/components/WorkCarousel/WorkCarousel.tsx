'use client'

import { Children, useState } from 'react'
import type { ReactNode } from 'react'
import { SceneArrow } from '../SceneArrow/SceneArrow'

import './WorkCarousel.scss'

type WorkCarouselProps = {
  children: ReactNode
}

export function WorkCarousel({ children }: WorkCarouselProps) {
  const cards = Children.toArray(children)
  const count = cards.length

  const [activeIndex, setActiveIndex] = useState(Math.floor(count / 2))

  if (!count) return null

  const previous = () => {
    setActiveIndex((index) => (index - 1 + count) % count)
  }

  const next = () => {
    setActiveIndex((index) => (index + 1) % count)
  }

  return (
    <div className="work-carousel">
      {cards.length > 1 && (
        // <div className="work-carousel__controls">
        //   <button
        //     type="button"
        //     className="work-carousel__button"
        //     onClick={previous}
        //     aria-label="Previous project"
        //     disabled={count <= 1}
        //   >
        //     <span aria-hidden="true">‹</span>
        //   </button>

        //   <span className="work-carousel__counter">
        //     {activeIndex + 1} / {count}
        //   </span>

        //   <button
        //     type="button"
        //     className="work-carousel__button"
        //     onClick={next}
        //     aria-label="Next project"
        //     disabled={count <= 1}
        //   >
        //     <span aria-hidden="true">›</span>
        //   </button>
        // </div>
        <div className="work-carousel__controls">
          <SceneArrow
            onClick={previous}
            direction="left"
            size="compact"
            ariaLabel="Previous project"
            effects={{ still: false }}
          />

          <span className="work-carousel__counter">
            {activeIndex + 1} / {count}
          </span>

          <SceneArrow
            onClick={next}
            direction="right"
            size="compact"
            ariaLabel="Next project"
            effects={{ still: false }}
          />
        </div>
      )}

      <div className="work-carousel__track">
        {cards.map((card, index) => {
          const offset = (index - activeIndex + count) % count

          const position =
            offset === 0
              ? 'center'
              : offset === 1
                ? 'right'
                : offset === count - 1
                  ? 'left'
                  : 'back'

          return (
            <div
              key={index}
              className={`work-carousel__item work-carousel__item--${position}`}
              aria-hidden={position !== 'center'}
              inert={position !== 'center'}
            >
              {card}
            </div>
          )
        })}
      </div>
    </div>
  )
}
