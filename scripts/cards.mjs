// Draws the pictures in the README.
//   node scripts/cards.mjs          graphs, from live GitHub data (runs every day)
//   node scripts/cards.mjs --all    the banner and the tools graph as well
import fs from 'node:fs'

const USER = process.env.PROFILE_USER || 'apsdeveloper461'
const TOKEN = process.env.GITHUB_TOKEN
const font = fs.readFileSync('scripts/mona-sans.woff2').toString('base64')

const themes = {
  light: { panel: '#eef3f8', ink: '#12205a', soft: '#4a5a8c', line: '#c8d4e6', bar: '#2347c9', layers: ['#2347c9', '#009490', '#c98a0b', '#d23c5b'] },
  dark: { panel: '#0a1033', ink: '#eef2ff', soft: '#aab6e0', line: '#2b376f', bar: '#5f7dfa', layers: ['#5f7dfa', '#12a09d', '#c4880e', '#dd4a69'] },
}
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
const num = (n) => n.toLocaleString('en-US')
const r = (n) => Math.round(n * 100) / 100

const text = (x, y, s, { size = 14, weight = 500, fill, anchor = 'start', cls = '' } = {}) =>
  `<text x="${r(x)}" y="${r(y)}" font-size="${size}" font-weight="${weight}" fill="${fill}" text-anchor="${anchor}"${cls ? ` class="${cls}"` : ''}>${esc(s)}</text>`

// A bar with a rounded end, square where it meets the baseline.
const column = (x, base, w, h, fill, delay) => {
  const k = Math.min(4, w / 2, h)
  return h <= 0 ? '' : `<path class="up" style="transform-origin:0 ${r(base)}px;animation-delay:${delay}ms" fill="${fill}" d="M${r(x)} ${r(base)}V${r(base - h + k)}q0 ${-k} ${k} ${-k}h${r(w - 2 * k)}q${k} 0 ${k} ${k}V${r(base)}z"/>`
}
const row = (x, y, w, h, fill, delay) =>
  `<path class="along" style="transform-origin:${r(x)}px 0;animation-delay:${delay}ms" fill="${fill}" d="M${r(x)} ${r(y)}h${r(w - 4)}q4 0 4 4v${h - 8}q0 4 -4 4h${r(-(w - 4))}z"/>`

const page = (w, h, t, label, body, css = '') => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${esc(label).replace(/"/g, '&quot;')}">
<style>
@font-face{font-family:Mona;font-weight:400 800;src:url(data:font/woff2;base64,${font}) format("woff2")}
text{font-family:Mona,"Mona Sans",-apple-system,"Segoe UI",sans-serif}
.up{animation:up .7s cubic-bezier(.22,1,.36,1) both}.along{animation:along .8s cubic-bezier(.22,1,.36,1) both}.show{animation:show .6s ease-out both}
@keyframes up{from{transform:scaleY(0)}}@keyframes along{from{transform:scaleX(0)}}@keyframes show{from{opacity:0}}
${css}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}
</style>
<rect width="${w}" height="${h}" rx="${w > 500 ? 24 : 18}" fill="${t.panel}"/>
${body}
</svg>
`

const save = (name, draw) => {
  for (const mode of ['light', 'dark'])
    for (const size of ['wide', 'phone']) fs.writeFileSync(`assets/${name}-${mode}-${size}.svg`, draw(themes[mode], size === 'phone', mode))
}

/* ---------- Banner: the four layers of a product, pulled apart ---------- */
const layers = [
  ['Interface', 'Next.js, React Native', '#2347c9', '#17308f'],
  ['API', 'NestJS, Express', '#0f9d9a', '#0a6b6a'],
  ['Data', 'PostgreSQL, MongoDB', '#f4b223', '#b97c09'],
  ['Services', 'AWS, Docker, AI', '#d23c5b', '#8f2039'],
]
const star = (cx, cy, s) => {
  const p = []
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2
    const q = i % 2 ? s * 0.76 : s
    p.push(`${r(cx + q * Math.cos(a))},${r(cy + q * Math.sin(a))}`)
  }
  return `<polygon points="${p.join(' ')}"/>`
}
function banner(t, phone) {
  const shot = fs.readFileSync('scripts/top-sheet.jpg').toString('base64')
  const W = phone ? 400 : 860
  const H = phone ? 560 : 372
  const [w, h, gap, tx, ty] = phone ? [186, 124, 42, 132, 262] : [208, 138, 48, 512, 36]
  const iso = 'matrix(.866 .5 -.866 .5 0 0)'
  const art = [
    '',
    [0, 1, 2, 3, 4].map((i) => `<circle cx="18" cy="${20 + i * 25}" r="4"/><rect x="30" y="${16 + i * 25}" width="${[120, 80, 150, 96, 132][i]}" height="8" rx="4"/>`).join(''),
    [0, 1, 2, 3, 4].map((i) => [0, 1, 2, 3].map((j) => `<rect x="${12 + j * ((w - 20) / 4)}" y="${14 + i * 23}" width="${(w - 20) / 4 - 6}" height="${i ? 7 : 12}" rx="3"/>`).join('')).join(''),
    [0, 1, 2, 3, 4].map((j) => [0, 1, 2].map((i) => star(26 + j * ((w - 30) / 4.6), 24 + i * ((h - 40) / 2.2), 13)).join('')).join(''),
  ]
  let sheets = ''
  for (let i = 3; i >= 0; i--) {
    const [name, tools, c, deep] = layers[i]
    const y = ty + i * gap
    const rx = tx + w * 0.866
    const ry = y + w * 0.5
    const lx = phone ? rx + 8 : rx + 14
    sheets += `<g transform="translate(${tx} ${y})"><g class="sheet s${i}"><g transform="translate(0 7)"><rect width="${w}" height="${h}" rx="14" fill="${deep}" transform="${iso}"/></g><g transform="${iso}"><rect width="${w}" height="${h}" rx="14" fill="${c}"/>${
      i ? `<g fill="${i === 2 ? '#0d1a57' : '#fff'}" opacity=".42">${art[i]}</g>` : `<clipPath id="k"><rect x="5" y="5" width="${w - 10}" height="${h - 10}" rx="10"/></clipPath><image href="data:image/jpeg;base64,${shot}" x="5" y="5" width="${w - 10}" height="${h - 10}" preserveAspectRatio="xMidYMin slice" clip-path="url(#k)"/>`
    }</g></g></g>`
    sheets += `<g class="show" style="animation-delay:${900 + i * 110}ms">${text(lx, ry + (phone ? 4 : 0), name, { size: phone ? 15 : 15, weight: 700, fill: t.ink })}${phone ? '' : text(lx, ry + 18, tools, { size: 12.5, fill: t.soft })}</g>`
  }
  // One request, travelling from the screen down to the services and back.
  const fx = tx + (w - h) * 0.866
  const fy = ty + (w + h) * 0.5
  sheets += `<g class="show" style="animation-delay:1400ms"><path d="M${r(fx)} ${r(fy + 6)}V${r(fy + gap * 3)}" stroke="#fff" stroke-opacity=".5" stroke-width="2"/><circle class="req" cx="${r(fx)}" cy="${r(fy + 6)}" r="5" fill="#fff" stroke="#12205a" stroke-width="2"/></g>`
  const x = phone ? 28 : 44
  const big = phone ? 42 : 47
  const top = phone ? 66 : 112
  const lead = phone
    ? ['Full-stack AI engineer in Lahore.', 'I take products from the first idea', 'to software that runs in production.']
    : ['Full-stack AI engineer in Lahore.', 'I take products from the first idea', 'to software that runs in production.']
  const body = `<g letter-spacing="${phone ? -1.4 : -1.8}">${['Mehboob Alam', 'builds every', 'layer.'].map((s, i) => text(x, top + i * big * 1.02, s, { size: big, weight: 800, fill: t.ink })).join('')}</g>
${lead.map((s, i) => text(x, top + big * 2.04 + (phone ? 38 : 46) + i * 23, s, { size: 15.5, weight: 450, fill: t.soft })).join('')}
${sheets}`
  const css = [1, 2, 3].map((i) => `.s${i}{animation:open${i} 1.3s .25s cubic-bezier(.22,1,.36,1) both}@keyframes open${i}{from{transform:translateY(${-i * (gap - 9)}px)}}`).join('') + `.req{animation:req 4.2s 2.2s ease-in-out infinite}@keyframes req{0%,12%{transform:none}46%,58%{transform:translateY(${gap * 3 - 6}px)}92%,100%{transform:none}}`
  return page(W, H, t, 'Mehboob Alam builds every layer. Full-stack AI engineer in Lahore.', body, css)
}

/* ---------- Tools, counted across the portfolio ---------- */
const tools = JSON.parse(fs.readFileSync('scripts/tools.json'))
function toolsCard(t, phone) {
  const W = phone ? 400 : 860
  const x = phone ? 24 : 44
  const list = tools.list
  const max = Math.max(...list.map((l) => l[1]))
  const half = Math.ceil(list.length / 2)
  const rowH = 30
  const top = phone ? 124 : 116
  const H = top + (phone ? list.length : half) * rowH + 18
  const names = ['Interface', 'API', 'Data']
  let b = text(x, phone ? 40 : 46, 'Tools I reach for most', { size: 19, weight: 700, fill: t.ink }) + text(x, phone ? 63 : 70, phone ? `By number of projects, out of ${tools.projects}` : `Frameworks, libraries and databases, by number of projects out of ${tools.projects}`, { size: 13.5, fill: t.soft })
  names.forEach((n, i) => {
    const lx = (phone ? x : W - 44 - 214) + [0, 96, 160][i]
    const ly = phone ? 92 : 46
    b += `<rect x="${lx}" y="${ly - 10}" width="11" height="11" rx="3" fill="${t.layers[i]}"/>${text(lx + 17, ly, n, { size: 13.5, fill: t.soft })}`
  })
  const colW = phone ? W - 48 : (W - 88 - 48) / 2
  list.forEach(([n, c, l], i) => {
    const col = phone ? 0 : Math.floor(i / half)
    const ox = x + col * (colW + 48)
    const y = top + (phone ? i : i % half) * rowH
    const bx = ox + 112
    const bw = ((colW - 112 - 30) * c) / max
    b += text(ox, y + 5, n, { size: 14, fill: t.ink }) + row(bx, y - 7, bw, 14, t.layers[names.indexOf(l)], i * 45) + text(bx + bw + 8, y + 5, c, { size: 13.5, weight: 600, fill: t.ink, cls: 'show' })
  })
  return page(W, H, t, `Tools I reach for most: ${list.map((l) => `${l[0]} in ${l[1]} projects`).join(', ')}`, b)
}

/* ---------- Live numbers ---------- */
async function ask(query, variables) {
  const res = await fetch('https://api.github.com/graphql', { method: 'POST', headers: { authorization: `bearer ${TOKEN}`, 'user-agent': 'profile-readme' }, body: JSON.stringify({ query, variables }), signal: AbortSignal.timeout(20000) })
  const out = await res.json()
  if (!out.data || out.errors) throw new Error(JSON.stringify(out.errors || out).slice(0, 300))
  return out.data.user
}
async function collect() {
  const cal = 'contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}'
  const me = await ask(`query($u:String!){user(login:$u){createdAt repositories(first:100,ownerAffiliations:OWNER,privacy:PUBLIC,isFork:false){nodes{primaryLanguage{name}}} all:repositories(ownerAffiliations:OWNER,privacy:PUBLIC){totalCount} contributionsCollection{${cal}}}}`, { u: USER })
  const first = +me.createdAt.slice(0, 4)
  const years = await Promise.all(Array.from({ length: new Date().getUTCFullYear() - first + 1 }, (_, i) => first + i).map((y) => ask(`query($u:String!,$a:DateTime!,$b:DateTime!){user(login:$u){contributionsCollection(from:$a,to:$b){${cal}}}}`, { u: USER, a: `${y}-01-01T00:00:00Z`, b: `${y}-12-31T23:59:59Z` })))
  const days = (c) => c.contributionsCollection.contributionCalendar.weeks.flatMap((w) => w.contributionDays)
  const today = new Date().toISOString().slice(0, 10)
  const all = [...new Map(years.flatMap(days).map((d) => [d.date, d.contributionCount])).entries()].filter(([d]) => d <= today).sort()
  const last = days(me)
  const byMonth = {}
  for (const [d, c] of all) byMonth[d.slice(0, 7)] = (byMonth[d.slice(0, 7)] || 0) + c
  let run = 0
  let streak = 0
  for (const [, c] of all) streak = Math.max(streak, (run = c ? run + 1 : 0))
  const week = [0, 0, 0, 0, 0, 0, 0]
  for (const d of last) week[(new Date(d.date).getUTCDay() + 6) % 7] += d.contributionCount
  const lang = {}
  for (const n of me.repositories.nodes) if (n.primaryLanguage) lang[n.primaryLanguage.name] = (lang[n.primaryLanguage.name] || 0) + 1
  return { since: me.createdAt.slice(0, 7), year: me.contributionsCollection.contributionCalendar.totalContributions, total: all.reduce((a, [, c]) => a + c, 0), active: last.filter((d) => d.contributionCount).length, streak, repos: me.all.totalCount, months: Object.entries(byMonth).slice(-36), week, langs: Object.entries(lang).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])) }
}
const monthName = (m, full) => `${months[+m.slice(5) - 1]}${full ? ` ${m.slice(0, 4)}` : ''}`

function activity(d) {
  return (t, phone) => {
    const W = phone ? 400 : 860
    const x = phone ? 24 : 44
    const right = W - x
    let b = text(x - 2, phone ? 72 : 92, num(d.year), { size: phone ? 54 : 60, weight: 750, fill: t.ink }) + text(x, phone ? 98 : 120, 'contributions in the last 12 months', { size: 15, fill: t.soft })
    const facts = [[num(d.total), `since ${monthName(d.since, true)}`], [d.active, 'active days this past year'], [d.streak, 'days, longest streak'], [d.repos, 'public repositories']]
    facts.forEach(([v, l], i) => {
      const fx = phone ? x + (i % 2) * 182 : 424 + (i % 2) * 206
      const fy = phone ? 146 + Math.floor(i / 2) * 58 : 66 + Math.floor(i / 2) * 58
      b += text(fx, fy, v, { size: 24, weight: 700, fill: t.ink }) + text(fx, fy + 20, l, { size: 13.5, fill: t.soft })
    })
    const top = phone ? 304 : 206
    const base = top + (phone ? 130 : 140)
    b += text(x, top - 34, `Contributions per month${d.months.length === 36 ? ', last three years' : ''}`, { size: 15.5, weight: 700, fill: t.ink })
    const vals = d.months.map((m) => m[1])
    const peak = Math.max(...vals)
    const step = [50, 100, 200, 250, 500, 1000, 2000].find((s) => peak / s <= 3) || 5000
    const topVal = Math.max(peak, step * Math.floor(peak / step))
    const left = x + 34
    const scale = (v) => (v / topVal) * (base - top)
    for (let v = 0; v <= topVal; v += step) b += `<path d="M${left} ${r(base - scale(v)) + 0.5}H${right}" stroke="${t.line}"/>` + text(left - 8, base - scale(v) + 4, num(v), { size: 12, fill: t.soft, anchor: 'end' })
    const slot = (right - left) / vals.length
    const bw = Math.min(24, slot - (phone ? 2.5 : 6))
    d.months.forEach(([m, v], i) => {
      const bx = left + i * slot + (slot - bw) / 2
      b += column(bx, base, bw, scale(v), t.bar, i * 18)
      if (m.endsWith('-01') || (!phone && m.endsWith('-07'))) b += text(left + i * slot + slot / 2, base + 20, monthName(m, m.endsWith('-01')), { size: 12, fill: t.soft, anchor: i === 0 && phone ? 'start' : 'middle' })
      if (v === peak && vals.indexOf(peak) === i) b += text(bx + bw / 2, base - scale(v) - 8, `${num(v)} in ${monthName(m)}`, { size: 13, weight: 600, fill: t.ink, anchor: 'middle', cls: 'show' })
    })
    return page(W, base + 40, t, `${num(d.year)} contributions in the last 12 months, ${num(d.total)} since ${monthName(d.since, true)}. Longest streak ${d.streak} days. ${d.repos} public repositories. Contributions per month: ${d.months.map(([m, v]) => `${monthName(m, true)} ${v}`).join(', ')}`, b)
  }
}

function rhythm(d) {
  return (t, phone) => {
    const W = phone ? 400 : 860
    const x = phone ? 24 : 44
    const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
    const peak = Math.max(...d.week)
    const pw = phone ? W - 48 : 352
    const base = 218
    let b = text(x, 46, 'When I work', { size: 19, weight: 700, fill: t.ink }) + text(x, 69, 'Contributions by weekday, last 12 months', { size: 13.5, fill: t.soft })
    b += `<path d="M${x} ${base + 0.5}h${pw}" stroke="${t.line}"/>`
    d.week.forEach((v, i) => {
      const cx = x + (i + 0.5) * (pw / 7)
      const h = (v / peak) * 104
      b += column(cx - 12, base, 24, h, t.bar, i * 60) + text(cx, base - h - 8, num(v), { size: 13, weight: 600, fill: t.ink, anchor: 'middle', cls: 'show' }) + text(cx, base + 21, names[i], { size: 13, fill: t.soft, anchor: 'middle' })
    })
    const ox = phone ? x : 464
    const oy = phone ? 262 : 0
    const rest = d.langs.slice(6).reduce((a, l) => a + l[1], 0)
    const list = [...d.langs.slice(0, 6), ...(rest ? [['Others', rest]] : [])]
    const lm = Math.max(...list.map((l) => l[1]))
    b += text(ox, oy + 46, 'What I write', { size: 19, weight: 700, fill: t.ink }) + text(ox, oy + 69, 'Public repositories by main language', { size: 13.5, fill: t.soft })
    list.forEach(([n, c], i) => {
      const y = oy + 98 + i * 23.5
      const bw = Math.max(8, ((pw - 134 - 28) * c) / lm)
      b += text(ox, y + 5, n === 'Jupyter Notebook' ? 'Jupyter' : n, { size: 13.5, fill: t.ink }) + row(ox + 96, y - 6, bw, 12, n === 'Others' ? t.line : t.bar, i * 60) + text(ox + 96 + bw + 8, y + 5, c, { size: 13, weight: 600, fill: t.ink, cls: 'show' })
    })
    return page(W, phone ? 262 + 262 : 262, t, `Contributions by weekday: ${names.map((n, i) => `${n} ${d.week[i]}`).join(', ')}. Public repositories by main language: ${list.map((l) => l.join(' ')).join(', ')}`, b)
  }
}

fs.mkdirSync('assets', { recursive: true })
if (process.argv.includes('--all')) {
  save('banner', banner)
  save('tools', toolsCard)
}
const file = 'assets/numbers.json'
const before = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : null
const now = await collect()
// A sudden drop means GitHub answered with only part of the data. Keep the old graphs.
if (before && now.total < before.total * 0.9) throw new Error(`Total fell from ${before.total} to ${now.total}; graphs left as they were`)
save('activity', activity(now))
save('rhythm', rhythm(now))
fs.writeFileSync(file, JSON.stringify(now, null, 1) + '\n')
console.log(`${now.year} this year, ${now.total} in total, streak ${now.streak}, active ${now.active}`)
