export type ContactIntent = 'project' | 'hello'

export type ContactEmailInput = {
  intent: ContactIntent
  name: string
  email: string
  projectName?: string
  projectDetails?: string
  budget?: string
  timeline?: string
  message?: string
}

export type RenderedEmail = {
  subject: string
  html: string
  text: string
}

// Hosted (not embedded) so Gmail/Outlook render it reliably. Override with EMAIL_LOGO_URL.
const LOGO_URL =
  process.env.EMAIL_LOGO_URL || 'https://caulm-zone-assets.s3.amazonaws.com/email/logo.png'

// Brand palette, mirrored from src/app/(frontend)/styles.scss.
// Email clients ignore CSS variables, so the values are inlined here.
const c = {
  page: '#0b1029',
  card: '#151d3e',
  inset: '#0e1534',
  border: '#2a3460',
  text: '#f8f8ff',
  muted: '#a9b3d6',
  purpleLight: '#ada2e6',
  purple: '#a080d5',
  blueLight: '#499ddd',
  blue: '#1f75c8',
}

const font =
  "system-ui,-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) =>
    ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;',
  )
}

function oneLine(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim()
}

export function buildSubject(input: ContactEmailInput): string {
  const name = oneLine(input.name)
  if (input.intent === 'project') {
    const project = input.projectName ? oneLine(input.projectName) : ''
    return `Caulm Zone · Project request${project ? `: ${project}` : ''} from ${name}`
  }
  return `Caulm Zone · Hello from ${name}`
}

function fieldRow(label: string, value: string, multiline = false): string {
  return `
    <tr>
      <td style="padding:0 0 20px 0;">
        <div style="font-family:${font};font-size:11px;line-height:16px;letter-spacing:1.5px;text-transform:uppercase;color:${c.muted};padding-bottom:6px;">${escapeHtml(label)}</div>
        ${
          multiline
            ? `<div style="font-family:${font};font-size:16px;line-height:26px;color:${c.text};background:${c.inset};border:1px solid ${c.border};border-radius:10px;padding:16px 18px;white-space:pre-wrap;overflow-wrap:anywhere;">${escapeHtml(value)}</div>`
            : `<div style="font-family:${font};font-size:16px;line-height:24px;color:${c.text};overflow-wrap:anywhere;">${escapeHtml(value)}</div>`
        }
      </td>
    </tr>`
}

function chip(label: string, value: string): string {
  return `<span style="display:inline-block;margin:0 8px 8px 0;font-family:${font};font-size:13px;line-height:18px;color:${c.text};background:${c.inset};border:1px solid ${c.border};border-radius:999px;padding:7px 14px;"><span style="color:${c.muted};">${escapeHtml(label)}</span>&nbsp; ${escapeHtml(value)}</span>`
}

export async function renderContactEmail(input: ContactEmailInput): Promise<RenderedEmail> {
  const isProject = input.intent === 'project'
  const subject = buildSubject(input)

  const accent = isProject ? c.purple : c.blueLight
  const badge = isProject ? 'Project request' : 'Hello'
  const heading = isProject
    ? input.projectName
      ? escapeHtml(input.projectName)
      : 'A new project request'
    : `${escapeHtml(input.name)} said hello`
  const intro = isProject
    ? `${escapeHtml(input.name)} wants to talk about a project.`
    : 'Someone stopped by caulm.zone and left a note.'

  const chips = isProject
    ? [chip('Budget', input.budget || 'Not sure yet'), chip('Timeline', input.timeline || 'Still figuring it out')].join('')
    : ''

  const body = isProject
    ? fieldRow('About the project', input.projectDetails ?? '', true)
    : fieldRow('Message', input.message ?? '', true)

  const replySubject = encodeURIComponent(
    isProject ? `Re: ${input.projectName || 'Your project'}` : 'Re: Hello from Caulm Zone',
  )
  const replyHref = `mailto:${encodeURIComponent(input.email)}?subject=${replySubject}`

  const preheader = isProject
    ? `${input.name} sent a project request${input.projectName ? ` for ${input.projectName}` : ''}.`
    : `${input.name} says hello.`

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${escapeHtml(subject)}</title>
</head>
<body style="margin:0;padding:0;background:${c.page};" bgcolor="${c.page}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${c.page};">${escapeHtml(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${c.page}" style="background:${c.page};">
  <tr>
    <td align="center" style="padding:40px 16px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:600px;">

        <!-- Logo -->
        <tr>
          <td align="center" style="padding:0 0 8px 0;">
            <img src="${LOGO_URL}" width="200" height="101" alt="Caulm Zone" style="display:block;width:200px;height:auto;border:0;">
          </td>
        </tr>
        <tr>
          <td align="center" style="padding:0 0 28px 0;font-family:${font};font-size:12px;line-height:16px;letter-spacing:4px;text-transform:uppercase;color:${c.purpleLight};">
            Caulm&nbsp;Zone
          </td>
        </tr>

        <!-- Card -->
        <tr>
          <td bgcolor="${c.card}" style="background:${c.card};border:1px solid ${c.border};border-top:3px solid ${accent};border-radius:16px;padding:32px 32px 12px 32px;">
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
              <tr>
                <td style="padding:0 0 16px 0;">
                  <span style="display:inline-block;font-family:${font};font-size:11px;line-height:16px;letter-spacing:1.5px;text-transform:uppercase;font-weight:600;color:${c.page};background:${accent};border-radius:999px;padding:4px 12px;">${badge}</span>
                </td>
              </tr>
              <tr>
                <td style="padding:0 0 6px 0;font-family:${font};font-size:26px;line-height:34px;font-weight:500;color:${c.text};">${heading}</td>
              </tr>
              <tr>
                <td style="padding:0 0 24px 0;font-family:${font};font-size:15px;line-height:24px;color:${c.muted};">${intro}</td>
              </tr>
              <tr>
                <td style="padding:0 0 24px 0;border-bottom:1px solid ${c.border};">
                  <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                    <tr>
                      <td style="font-family:${font};font-size:16px;line-height:24px;color:${c.text};font-weight:600;">${escapeHtml(input.name)}</td>
                    </tr>
                    <tr>
                      <td style="font-family:${font};font-size:15px;line-height:22px;"><a href="mailto:${escapeHtml(input.email)}" style="color:${c.blueLight};text-decoration:none;">${escapeHtml(input.email)}</a></td>
                    </tr>
                  </table>
                </td>
              </tr>
              <tr><td style="padding:24px 0 0 0;"></td></tr>
              ${chips ? `<tr><td style="padding:0 0 12px 0;">${chips}</td></tr>` : ''}
              ${body}
              <tr>
                <td style="padding:4px 0 24px 0;">
                  <a href="${replyHref}" style="display:inline-block;font-family:${font};font-size:15px;line-height:20px;font-weight:600;color:${c.page};background:${accent};border-radius:10px;padding:12px 22px;text-decoration:none;">Reply to ${escapeHtml(input.name.split(' ')[0] || input.name)} &rarr;</a>
                </td>
              </tr>
            </table>
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td align="center" style="padding:24px 16px 0 16px;font-family:${font};font-size:12px;line-height:18px;color:${c.muted};">
            Sent from the contact form at <a href="https://caulm.zone" style="color:${c.purpleLight};text-decoration:none;">caulm.zone</a>.<br>
            Replying to this email goes straight to ${escapeHtml(input.name)}.
          </td>
        </tr>
      </table>
    </td>
  </tr>
</table>
</body>
</html>`

  const textLines = [
    `CAULM ZONE · ${badge.toUpperCase()}`,
    '',
    `From: ${input.name} <${input.email}>`,
  ]
  if (isProject) {
    if (input.projectName) textLines.push(`Project: ${input.projectName}`)
    textLines.push(`Budget: ${input.budget || 'Not sure yet'}`)
    textLines.push(`Timeline: ${input.timeline || 'Still figuring it out'}`)
    textLines.push('', 'About the project:', input.projectDetails ?? '')
  } else {
    textLines.push('', 'Message:', input.message ?? '')
  }
  textLines.push('', '—', 'Sent from the contact form at https://caulm.zone')

  return {
    subject,
    html,
    text: textLines.join('\n'),
  }
}
