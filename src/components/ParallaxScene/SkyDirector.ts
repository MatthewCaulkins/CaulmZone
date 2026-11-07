export type SkyMood = 'quiet' | 'stirring' | 'event'

export type SkyEvent =
  | { type: 'shooting-star'; count: number }
  | { type: 'nebula-pulse'; intensity: number; duration: number }
  | { type: 'spiral'; intensity: number; duration: number }
  | { type: 'comet'; intensity: number; duration: number }

type SkyListener = (event: SkyEvent) => void
type MoodListener = (mood: SkyMood) => void

const random = (min: number, max: number) => min + Math.random() * (max - min)

const choose = <T>(items: T[]): T => items[Math.floor(Math.random() * items.length)]

export class SkyDirector {
  private eventListeners = new Set<SkyListener>()
  private moodListeners = new Set<MoodListener>()
  private timers = new Set<ReturnType<typeof setTimeout>>()
  private running = false
  private mood: SkyMood = 'quiet'

  subscribe(listener: SkyListener) {
    this.eventListeners.add(listener)
    return () => {
      this.eventListeners.delete(listener)
    }
  }

  subscribeMood(listener: MoodListener) {
    this.moodListeners.add(listener)
    listener(this.mood)

    return () => {
      this.moodListeners.delete(listener)
    }
  }

  private emit(event: SkyEvent) {
    if (!this.running) return

    for (const listener of this.eventListeners) {
      listener(event)
    }
  }

  private setMood(mood: SkyMood) {
    this.mood = mood

    for (const listener of this.moodListeners) {
      listener(mood)
    }
  }

  private schedule(callback: () => void, delay: number) {
    const timer = setTimeout(() => {
      this.timers.delete(timer)
      if (this.running) callback()
    }, delay)

    this.timers.add(timer)
  }

  start() {
    if (this.running) return

    this.running = true
    this.runQuiet()
  }

  stop() {
    this.running = false

    for (const timer of this.timers) {
      clearTimeout(timer)
    }

    this.timers.clear()
  }

  private runQuiet() {
    this.setMood('quiet')

    const duration = random(12000, 20000)

    this.schedule(
      () => {
        this.emit({
          type: 'shooting-star',
          count: Math.random() < 0.4 ? 2 : 1,
        })
      },
      random(2000, 5000),
    )

    this.schedule(
      () => {
        this.emit({
          type: 'nebula-pulse',
          intensity: random(0.65, 0.85),
          duration: random(6500, 10000),
        })
      },
      random(4000, 7000),
    )

    this.schedule(() => this.runStirring(), duration)
  }

  private runStirring() {
    this.setMood('stirring')

    const duration = random(16000, 25000)

    this.schedule(
      () => {
        this.emit({
          type: 'nebula-pulse',
          intensity: random(0.8, 1),
          duration: random(7000, 11000),
        })
      },
      random(1000, 3000),
    )

    this.schedule(
      () => {
        this.emit({
          type: 'shooting-star',
          count: Math.random() < 0.5 ? 3 : 2,
        })
      },
      random(4000, 7000),
    )

    if (Math.random() < 0.45) {
      this.schedule(
        () => {
          this.emit({
            type: 'spiral',
            intensity: random(0.55, 0.8),
            duration: random(5000, 8000),
          })
        },
        random(8000, 11000),
      )
    }

    this.schedule(() => this.runEvent(), duration)
  }

  private runEvent() {
    this.setMood('event')

    const eventType = choose(['comet', 'spiral'] as const)
    const duration = random(12000, 18000)

    this.emit({
      type: eventType,
      intensity: random(0.85, 1),
      duration: eventType === 'comet' ? random(6500, 10000) : random(7000, 11000),
    })

    this.schedule(
      () => {
        this.emit({
          type: 'nebula-pulse',
          intensity: random(0.85, 1),
          duration: random(7000, 11000),
        })
      },
      random(1000, 2500),
    )

    this.schedule(
      () => {
        this.emit({
          type: 'shooting-star',
          count: Math.random() < 0.5 ? 2 : 3,
        })
      },
      random(4000, 7000),
    )

    this.schedule(() => this.runQuiet(), duration)
  }
}
