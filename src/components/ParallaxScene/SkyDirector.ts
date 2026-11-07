export type SkyMood = 'quiet' | 'stirring' | 'event'

export type SkyEvent =
  | { type: 'shooting-star'; count: number }
  | { type: 'nebula-pulse'; intensity: number; duration: number }
  | { type: 'spiral'; intensity: number; duration: number }
  | { type: 'comet'; intensity: number; duration: number }

type SkyEventType = SkyEvent['type']
type SkyListener = (event: SkyEvent) => void
type MoodListener = (mood: SkyMood) => void

const random = (min: number, max: number) => min + Math.random() * (max - min)
const choose = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]

const COOLDOWNS: Record<SkyEventType, number> = {
  'shooting-star': 3500,
  'nebula-pulse': 5000,
  spiral: 12000,
  comet: 14000,
}

const MAX_CONCURRENT = 3

export class SkyDirector {
  private eventListeners = new Set<SkyListener>()
  private moodListeners = new Set<MoodListener>()
  private timers = new Set<ReturnType<typeof setTimeout>>()

  private running = false
  private suspended = false
  private mood: SkyMood = 'quiet'

  private activeUntil = new Map<SkyEventType, number>()
  private lastEmitted = new Map<SkyEventType, number>()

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

  private setMood(mood: SkyMood) {
    this.mood = mood

    for (const listener of this.moodListeners) {
      listener(mood)
    }
  }

  private getEventDuration(event: SkyEvent): number {
    switch (event.type) {
      case 'shooting-star':
        return 2500
      case 'comet':
        return event.duration * 1.5
      default:
        return event.duration
    }
  }

  private emit(event: SkyEvent) {
    if (!this.running || this.suspended || document.hidden) return

    const now = performance.now()
    const type = event.type

    const last = this.lastEmitted.get(type) ?? -Infinity
    const activeUntil = this.activeUntil.get(type) ?? 0

    // Don't start another instance of an effect already playing.
    if (now < activeUntil) return

    // Prevent the same effect from firing too frequently.
    if (now - last < COOLDOWNS[type]) return

    // Limit the number of distinct effects playing simultaneously.
    const activeCount = [...this.activeUntil.values()].filter((end) => end > now).length

    if (activeCount >= MAX_CONCURRENT) return

    this.lastEmitted.set(type, now)
    this.activeUntil.set(type, now + this.getEventDuration(event))

    for (const listener of this.eventListeners) {
      listener(event)
    }
  }

  private schedule(callback: () => void, delay: number) {
    if (!this.running || this.suspended) return

    const timer = setTimeout(() => {
      this.timers.delete(timer)

      if (this.running && !this.suspended) {
        callback()
      }
    }, delay)

    this.timers.add(timer)
  }

  private clearTimers() {
    for (const timer of this.timers) {
      clearTimeout(timer)
    }

    this.timers.clear()
  }

  private resetPerformance() {
    this.clearTimers()
    this.activeUntil.clear()
    this.lastEmitted.clear()
  }

  private handleVisibility = () => {
    if (!this.running) return

    if (document.hidden) {
      this.suspended = true
      this.resetPerformance()
      return
    }

    // Start fresh rather than trying to catch up.
    this.suspended = false
    this.resetPerformance()
    this.schedule(() => this.runQuiet(), 2000)
  }

  start() {
    if (this.running) return

    this.running = true
    this.suspended = document.hidden

    document.addEventListener('visibilitychange', this.handleVisibility)

    if (!this.suspended) {
      this.runQuiet()
    }
  }

  stop() {
    this.running = false
    this.suspended = false

    document.removeEventListener('visibilitychange', this.handleVisibility)

    this.resetPerformance()
    this.setMood('quiet')
  }

  private runQuiet() {
    this.setMood('quiet')

    const duration = random(16000, 24000)

    this.schedule(
      () => {
        this.emit({
          type: 'shooting-star',
          count: Math.random() < 0.4 ? 2 : 1,
        })
      },
      random(2500, 5500),
    )

    this.schedule(
      () => {
        this.emit({
          type: 'nebula-pulse',
          intensity: random(0.55, 0.75),
          duration: random(5000, 8000),
        })
      },
      random(7000, 11000),
    )

    this.schedule(() => this.runStirring(), duration)
  }

  private runStirring() {
    this.setMood('stirring')

    const duration = random(18000, 26000)

    this.schedule(() => {
      this.emit({
        type: 'shooting-star',
        count: 2,
      })
    }, 2000)

    this.schedule(() => {
      this.emit({
        type: 'nebula-pulse',
        intensity: random(0.7, 0.9),
        duration: random(6000, 9000),
      })
    }, 6500)

    if (Math.random() < 0.45) {
      this.schedule(() => {
        this.emit({
          type: 'spiral',
          intensity: random(0.55, 0.8),
          duration: random(5000, 7000),
        })
      }, 12000)
    }

    this.schedule(() => this.runEvent(), duration)
  }

  private runEvent() {
    this.setMood('event')

    const eventType = choose(['comet', 'spiral'] as const)
    const duration = random(18000, 24000)

    // Lead with the primary event.
    this.schedule(() => {
      this.emit({
        type: eventType,
        intensity: random(0.85, 1),
        duration: random(6500, 9000),
      })
    }, 1000)

    // Secondary effects follow in sequence.
    this.schedule(() => {
      this.emit({
        type: 'nebula-pulse',
        intensity: random(0.8, 1),
        duration: random(6000, 9000),
      })
    }, 5000)

    this.schedule(() => {
      this.emit({
        type: 'shooting-star',
        count: 3,
      })
    }, 11000)

    this.schedule(() => this.runQuiet(), duration)
  }
}
