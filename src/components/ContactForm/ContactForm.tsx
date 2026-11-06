'use client'

import { useState, type FormEvent } from 'react'
import { ArrowUpRight, CheckCircle2 } from 'lucide-react'
import './ContactForm.scss'

type ContactIntent = 'select' | 'project' | 'hello'

type FormData = {
  name: string
  email: string
  website: string
  projectName: string
  projectDetails: string
  budget: string
  timeline: string
  message: string
}

const initialData: FormData = {
  name: '',
  email: '',
  website: '',
  projectName: '',
  projectDetails: '',
  message: '',
  budget: '',
  timeline: '',
}

export function ContactForm() {
  const [intent, setIntent] = useState<ContactIntent>('select')
  const [form, setForm] = useState<FormData>(initialData)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')

  const update = (field: keyof FormData, value: string) => {
    setForm((current) => ({ ...current, [field]: value }))
    if (status === 'error') setStatus('idle')
  }

  const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())

  const commonValid = Boolean(form.name.trim()) && validEmail

  const intentValid =
    intent === 'project'
      ? Boolean(form.projectDetails.trim())
      : intent === 'hello'
        ? Boolean(form.message.trim())
        : false

  const canSubmit = commonValid && intentValid && status !== 'submitting'

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!canSubmit) return

    setStatus('submitting')

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          intent,
          ...form,
        }),
      })

      if (!response.ok) {
        throw new Error('Unable to send message')
      }

      setStatus('success')
    } catch {
      setStatus('error')
    }
  }

  if (status === 'success') {
    return (
      <div className="contact-form contact-form--success">
        <CheckCircle2 size={36} aria-hidden="true" />
        <h3>Message received!</h3>
        <p>Thanks for reaching out. I'll be in touch soon.</p>
        <button
          type="button"
          onClick={() => {
            setForm(initialData)
            setStatus('idle')
          }}
        >
          Send another message
        </button>
      </div>
    )
  }

  return (
    <form className="contact-form" onSubmit={handleSubmit}>
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: '1px',
          height: '1px',
          overflow: 'hidden',
          clipPath: 'inset(50%)',
        }}
      >
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(event) => update('website', event.target.value)}
        />

        <input id="contact-website" name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>
      <div className="contact-form__intro">
        <h2>Let's talk!</h2>
        <p>Have something in mind? I'd love to hear about it.</p>
      </div>

      <div className="contact-form__field">
        {/* <label htmlFor="contact-intent">What brings you here?</label> */}
        <select
          id="contact-intent"
          value={intent}
          onChange={(event) => {
            setIntent(event.target.value as ContactIntent)
            setStatus('idle')
          }}
        >
          <option value="select" disabled>
            What brings you here?
          </option>
          <option value="hello">Just wanted to say hello...</option>
          <option value="project">Tell me about your project</option>
        </select>
      </div>

      {intent !== 'select' && (
        <>
          <div className="contact-form__row">
            <div className="contact-form__field">
              <label htmlFor="contact-name">Your name *</label>
              <input
                id="contact-name"
                type="text"
                autoComplete="name"
                maxLength={120}
                required
                value={form.name}
                onChange={(event) => update('name', event.target.value)}
                placeholder="Your name"
              />
            </div>

            <div className="contact-form__field">
              <label htmlFor="contact-email">Email *</label>
              <input
                id="contact-email"
                type="email"
                autoComplete="email"
                maxLength={254}
                required
                value={form.email}
                onChange={(event) => update('email', event.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          {intent === 'project' ? (
            <>
              <div className="contact-form__field">
                <label htmlFor="contact-project">What's your project called?</label>
                <input
                  id="contact-project"
                  type="text"
                  maxLength={160}
                  value={form.projectName}
                  onChange={(event) => update('projectName', event.target.value)}
                  placeholder="A working title is fine"
                />
              </div>

              <div className="contact-form__field">
                <label htmlFor="contact-details">Tell me a little about it *</label>
                <textarea
                  id="contact-details"
                  rows={4}
                  maxLength={5000}
                  required
                  value={form.projectDetails}
                  onChange={(event) => update('projectDetails', event.target.value)}
                  placeholder="What are you imagining, building, or trying to solve?"
                />
              </div>

              <div className="contact-form__field">
                <label htmlFor="contact-budget">What's your budget?</label>
                <select
                  id="contact-budget"
                  value={form.budget}
                  onChange={(event) => update('budget', event.target.value)}
                >
                  <option value="">Not sure yet</option>
                  <option value="Under $2,500">Under $2,500</option>
                  <option value="$2,500–$5,000">$2,500–$5,000</option>
                  <option value="$5,000–$10,000">$5,000–$10,000</option>
                  <option value="$10,000–$25,000">$10,000–$25,000</option>
                  <option value="$25,000+">$25,000+</option>
                  <option value="Let's discuss">Let's discuss</option>
                </select>
              </div>
              <div className="contact-form__row">
                <div className="contact-form__field">
                  <label htmlFor="contact-budget">What's your budget?</label>
                  <select
                    id="contact-budget"
                    value={form.budget}
                    onChange={(event) => update('budget', event.target.value)}
                  >
                    <option value="">Not sure yet</option>
                    <option value="Under $2,500">Under $2,500</option>
                    <option value="$2,500–$5,000">$2,500–$5,000</option>
                    <option value="$5,000–$10,000">$5,000–$10,000</option>
                    <option value="$10,000–$25,000">$10,000–$25,000</option>
                    <option value="$25,000+">$25,000+</option>
                    <option value="Let's discuss">Let's discuss</option>
                  </select>
                </div>
                <div className="contact-form__field">
                  <label htmlFor="contact-timeline">What's your timeline?</label>
                  <select
                    id="contact-timeline"
                    value={form.timeline}
                    onChange={(event) => update('timeline', event.target.value)}
                  >
                    <option value="">Still figuring it out</option>
                    <option value="ASAP">As soon as possible</option>
                    <option value="Within a month">Within a month</option>
                    <option value="1–3 months">1–3 months</option>
                    <option value="3+ months">3+ months</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
              </div>
            </>
          ) : (
            <div className="contact-form__field">
              <label htmlFor="contact-message">What's on your mind? *</label>
              <textarea
                id="contact-message"
                rows={5}
                maxLength={5000}
                required
                value={form.message}
                onChange={(event) => update('message', event.target.value)}
                placeholder="I'm all ears..."
              />
            </div>
          )}
        </>
      )}

      {status === 'error' && (
        <p className="contact-form__error" role="alert">
          Something went wrong. Please try again.
        </p>
      )}

      <div className="contact-form__actions">
        <button type="submit" disabled={!canSubmit} className="contact-form__submit">
          {status === 'submitting' ? 'Sending...' : 'Send message'}
          {status !== 'submitting' && <ArrowUpRight size={18} aria-hidden="true" />}
        </button>
      </div>
    </form>
  )
}
