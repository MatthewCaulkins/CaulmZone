import { NextResponse } from 'next/server'
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2'

export const runtime = 'nodejs'

type ContactIntent = 'project' | 'hello'

type ContactPayload = {
  intent: ContactIntent
  name: string
  email: string
  projectName?: string
  projectDetails?: string
  budget?: string
  timeline?: string
  message?: string
  website?: string
}

const MAX_BODY_BYTES = 16_000

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function clean(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return ''
  return value.trim().slice(0, maxLength)
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }

    return entities[character]
  })
}

function formatHtml(fields: Array<[string, string]>): string {
  const rows = fields
    .filter(([, value]) => Boolean(value))
    .map(
      ([label, value]) => `
                <tr>
                    <th style="text-align:left;padding:12px;vertical-align:top;">
                        ${escapeHtml(label)}
                    </th>
                    <td style="padding:12px;white-space:pre-wrap;overflow-wrap:anywhere;">
                        ${escapeHtml(value)}
                    </td>
                </tr>
            `,
    )
    .join('')

  return `
        <div style="font-family:Arial,sans-serif;color:#20263a;max-width:680px;">
            <h2>New Caulm Contact Submission</h2>
            <table style="border-collapse:collapse;width:100%;">
                ${rows}
            </table>
        </div>
    `
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get('content-type') ?? ''

    if (!contentType.includes('application/json')) {
      return NextResponse.json({ error: 'Expected JSON' }, { status: 415 })
    }

    const raw = await request.text()

    if (new TextEncoder().encode(raw).length > MAX_BODY_BYTES) {
      return NextResponse.json({ error: 'Message too large' }, { status: 413 })
    }

    let payload: ContactPayload

    try {
      payload = JSON.parse(raw)
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
    }

    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return NextResponse.json({ error: 'Invalid submission' }, { status: 400 })
    }

    // Honeypot: silently accept obvious bot submissions.
    if (clean(payload.website, 500)) {
      return NextResponse.json({ success: true })
    }

    const intent = payload.intent
    const name = clean(payload.name, 120)
    const email = clean(payload.email, 254)
    const projectName = clean(payload.projectName, 160)
    const projectDetails = clean(payload.projectDetails, 5000)
    const budget = clean(payload.budget, 120)
    const timeline = clean(payload.timeline, 120)
    const message = clean(payload.message, 5000)

    if (
      !['project', 'hello'].includes(intent) ||
      !name ||
      !emailPattern.test(email) ||
      (intent === 'project' && !projectDetails) ||
      (intent === 'hello' && !message)
    ) {
      return NextResponse.json({ error: 'Please complete the required fields.' }, { status: 400 })
    }

    const fromAddress = process.env.CONTACT_FROM_EMAIL
    const toAddress = process.env.CONTACT_TO_EMAIL
    const region = process.env.AWS_REGION

    if (!fromAddress || !toAddress || !region) {
      console.error('Contact email configuration is missing')

      return NextResponse.json({ error: 'Contact service unavailable' }, { status: 503 })
    }

    const isProject = intent === 'project'

    const subject = isProject
      ? `[Caulm] New Project Inquiry${projectName ? ` — ${projectName}` : ''}`
      : '[Caulm] Someone Said Hello'

    const fields: Array<[string, string]> = [
      ['Inquiry Type', isProject ? 'Project Inquiry' : 'Friendly Message'],
      ['Name', name],
      ['Email', email],
    ]

    if (isProject) {
      fields.push(
        ['Project', projectName],
        ['Description', projectDetails],
        ['Budget', budget],
        ['Timeline', timeline],
      )
    } else {
      fields.push(['Message', message])
    }

    const textBody = fields
      .filter(([, value]) => Boolean(value))
      .map(([label, value]) => `${label}:\n${value}`)
      .join('\n\n')

    const client = new SESv2Client({ region })

    await client.send(
      new SendEmailCommand({
        FromEmailAddress: fromAddress,
        Destination: {
          ToAddresses: [toAddress],
        },
        ReplyToAddresses: [email],
        Content: {
          Simple: {
            Subject: {
              Data: subject,
              Charset: 'UTF-8',
            },
            Body: {
              Text: {
                Data: textBody,
                Charset: 'UTF-8',
              },
              Html: {
                Data: formatHtml(fields),
                Charset: 'UTF-8',
              },
            },
          },
        },
      }),
    )

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error('Contact submission failed:', error)

    return NextResponse.json(
      { error: 'Unable to send message. Please try again.' },
      { status: 500 },
    )
  }
}
