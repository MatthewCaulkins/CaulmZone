export type SkyMood = 'quiet' | 'stirring' | 'event'

export type SkyEvent =
  | { type: 'shooting-star'; count: number }
  | { type: 'meteor-storm'; count: number; intensity: number; duration: number }
  | { type: 'nebula-pulse'; intensity: number; duration: number }
  // Kept in the union so SpiralStars.tsx still type-checks while it's disabled.
  | { type: 'spiral'; intensity: number; duration: number }
  | { type: 'comet'; intensity: number; duration: number }

export type SkyAtmosphere = {
  auroraIntensity: number
  cloudDensity: number
  windSpeed: number
}

type SkyEventType = SkyEvent['type']
type SkyListener = (event: SkyEvent) => void
type MoodListener = (mood: SkyMood) => void

const random = (min: number, max: number) => min + Math.random() * (max - min)
const choose = <T>(items: readonly T[]): T => items[Math.floor(Math.random() * items.length)]

const COOLDOWNS: Record<SkyEventType, number> = {
  'shooting-star': 1500,
  'meteor-storm': 10000,
  'nebula-pulse': 15000,
  spiral: 4000, // unused while spiral is disabled; required by the Record type
  comet: 6000,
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
      case 'meteor-storm':
        return event.duration + 1500
      case 'comet':
        return event.duration * 1.5
      default:
        return event.duration
    }
  }

  private emit(event: SkyEvent, bypassCooldown = false) {
    if (!this.running || this.suspended || document.hidden) return

    const now = performance.now()
    const type = event.type

    const last = this.lastEmitted.get(type) ?? -Infinity
    const activeUntil = this.activeUntil.get(type) ?? 0

    // Don't start another instance of an effect already playing.
    if (now < activeUntil) return

    // Prevent the same effect from firing too frequently.
    if (!bypassCooldown && now - last < COOLDOWNS[type]) return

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
          duration: random(9000, 13000),
        })
      },
      random(7000, 11000),
    )

    this.schedule(() => this.runEvent(), duration) // this.runStirring()
  }

  // private runStirring() {
  //   this.setMood('stirring')

  //   const duration = random(18000, 26000)

  //   this.schedule(() => {
  //     this.emit({
  //       type: 'shooting-star',
  //       count: 2,
  //     })
  //   }, 2000)

  //   this.schedule(
  //     () => {
  //       this.emit({
  //         type: 'nebula-pulse',
  //         intensity: random(0.7, 0.9),
  //         duration: random(9000, 13000),
  //       })
  //     },
  //     random(6500, 12000),
  //   )

  //   this.schedule(() => this.runEvent(), duration)
  // }

  private runEvent() {
    this.setMood('event')

    const eventCount = Math.floor(random(2, 5))
    const eventTypes = ['comet', 'meteor-storm', 'nebula-pulse'] as const

    let delay = 1000

    for (let i = 0; i < eventCount; i++) {
      const type = choose(eventTypes)

      let event: SkyEvent

      switch (type) {
        case 'meteor-storm':
          event = {
            type,
            count: Math.floor(random(18, 32)),
            intensity: random(0.8, 1),
            duration: random(6500, 9000),
          }
          break

        case 'comet':
          event = {
            type,
            intensity: random(0.85, 1),
            duration: random(6500, 9000),
          }
          break

        case 'nebula-pulse':
          event = {
            type,
            intensity: random(0.8, 1),
            duration: random(10000, 15000),
          }
          break
      }

      this.schedule(() => this.emit(event, true), delay)

      // Wait for this event to finish before the next.
      delay += this.getEventDuration(event) + random(500, 2000)
    }

    // Once the entire sequence finishes, choose the next mood.
    this.schedule(() => {
      if (Math.random() < 0.5) {
        this.runQuiet()
      } else {
        this.runEvent()
      }
    }, delay)
  }
}
