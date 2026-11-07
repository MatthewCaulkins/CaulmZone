/**
 * Preview / send the branded contact emails.
 *
 *   pnpm email:test                 -> writes HTML previews to ./email-preview
 *   pnpm email:test --send          -> also sends both variants via SES
 *
 * Sending uses CONTACT_FROM_EMAIL / CONTACT_TO_EMAIL / AWS_REGION (and AWS_PROFILE).
 */
import 'dotenv/config'
import { mkdir, writeFile } from 'fs/promises'
import path from 'path'
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2'
import { renderContactEmail, type ContactEmailInput } from '../lib/email/contactEmail'

const samples: ContactEmailInput[] = [
  {
    intent: 'project',
    name: 'Jordan Rivera',
    email: 'jordan@example.com',
    projectName: 'Tidepool Field Guide',
    projectDetails:
      "We're a small marine science nonprofit and want an interactive field guide for tidepool visitors — something that feels playful on a phone at the beach.\n\nWe have illustrations ready and a rough content list. Would love your take on scope.",
    budget: '$10,000–$25,000',
    timeline: '1–3 months',
  },
  {
    intent: 'hello',
    name: 'Sam Okafor',
    email: 'sam@example.com',
    message:
      'Just found your site — the parallax mountains are gorgeous. Wanted to say hi and that I love the work!',
  },
]

async function main() {
  const send = process.argv.includes('--send')
  const outDir = path.join(process.cwd(), 'email-preview')
  await mkdir(outDir, { recursive: true })

  const from = process.env.CONTACT_FROM_EMAIL
  const to = process.env.CONTACT_TO_EMAIL
  const region = process.env.AWS_REGION
  const client = send ? new SESv2Client({ region }) : null

  if (send && (!from || !to || !region)) {
    throw new Error('CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL and AWS_REGION must be set to send')
  }

  for (const sample of samples) {
    const email = await renderContactEmail(sample)

    const file = path.join(outDir, `${sample.intent}.html`)
    await writeFile(file, email.html)
    console.log(`Preview: ${file}\n  Subject: ${email.subject}`)

    if (client) {
      const fromHeader = from!.includes('<') ? from! : `Caulm Zone <${from}>`
      const result = await client.send(
        new SendEmailCommand({
          FromEmailAddress: fromHeader,
          Destination: { ToAddresses: [to!] },
          ReplyToAddresses: [sample.email],
          Content: {
            Simple: {
              Subject: { Data: email.subject, Charset: 'UTF-8' },
              Body: {
                Text: { Data: email.text, Charset: 'UTF-8' },
                Html: { Data: email.html, Charset: 'UTF-8' },
              },
            },
          },
        }),
      )
      console.log(`  Sent from ${fromHeader} to ${to} (MessageId ${result.MessageId})`)
    }
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
