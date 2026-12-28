import { parse as parseYaml } from 'yaml'
import type { Handmade, Item, Lesson, To } from '../src/shared/types.ts'

interface Section { text: string; line: number }
interface Row { line: number; cells: Record<string, string> }

const list = (s = '') => s.split(';').map(x => x.trim()).filter(Boolean)

/** Settings between --- lines, plus the text after them. */
export function splitSettings(text: string, file: string): { settings: Record<string, unknown>; body: string; line: number } {
  const m = text.match(/^---\n([\s\S]*?)\n---\n/)
  if (!m) throw new Error(`${file}:1 needs settings between --- lines at the top`)
  return { settings: parseYaml(m[1]) ?? {}, body: text.slice(m[0].length), line: m[0].split('\n').length }
}

function tableRows(section: string, first: number, file: string): Row[] {
  const rows: { line: number; cells: string[] }[] = []
  section.split('\n').forEach((raw, i) => {
    if (!raw.trim().startsWith('|')) return
    const cells = raw.trim().replace(/^\||(?<!\\)\|$/g, '').split(/(?<!\\)\|/).map(c => c.trim().replaceAll('\\|', '|'))
    rows.push({ line: first + i, cells })
  })
  if (rows.length < 2) return []
  const heads = rows[0].cells.map(h => h.toLowerCase())
  return rows.slice(2).map(({ line, cells }) => {
    if (cells.length !== heads.length) throw new Error(`${file}:${line} has ${cells.length} cells but the table has ${heads.length} columns`)
    return { line, cells: Object.fromEntries(heads.map((h, i) => [h, cells[i]])) }
  })
}

export const parseTable = (section: string, file = 'table'): Record<string, string>[] =>
  tableRows(section, 1, file).map(r => r.cells)

const FIELDS: Record<Handmade['type'], string[]> = {
  'real-talk': ['audio', 'ask', 'options', 'answer', 'why'],
  'fix-it': ['sentence', 'wrong', 'right', 'why'],
  casual: ['from', 'answer', 'accept', 'why'],
  'whos-here': ['scene', 'options', 'answer'],
  'dinner-table': ['start', 'turns'],
}

function parseQuestions(section: Section, file: string): Handmade[] {
  const block = section.text.match(/```yaml\n([\s\S]*?)\n```/)
  if (!block) return []
  const where = `${file}:${section.line}`
  return ((parseYaml(block[1]) ?? []) as Handmade[]).map(q => {
    const fields = FIELDS[q.type]
    if (!fields) throw new Error(`${where} has an unknown question type "${q.type}"`)
    if (!q.id) throw new Error(`${where} has a ${q.type} question with no id`)
    const missing = fields.find(f => (q as unknown as Record<string, unknown>)[f] == null)
    if (missing) throw new Error(`${where} question ${q.id} is missing "${missing}"`)
    if ('options' in q && !q.options[q.answer]) throw new Error(`${where} question ${q.id} has no option number ${q.answer}`)
    if (q.type === 'dinner-table')
      for (const next of [q.start, ...Object.values(q.turns).flatMap(t => t.replies.map(r => r.next))])
        if (next !== null && !q.turns[next]) throw new Error(`${where} question ${q.id} leads to "${next}", which does not exist`)
    return q
  })
}

export function parseLesson(source: string, file: string): Lesson {
  const text = source.normalize('NFC').replaceAll('\r\n', '\n')
  const { settings, body, line: first } = splitSettings(text, file)
  for (const key of ['id', 'unit', 'order', 'title'])
    if (settings[key] == null) throw new Error(`${file}:1 settings are missing "${key}"`)

  if (settings.drill != null && settings.drill !== 'tones') throw new Error(`${file}:1 "drill" is "${settings.drill}", expected tones`)

  const sections: Record<string, Section> = {}
  let name = ''
  body.split('\n').forEach((raw, i) => {
    const head = raw.match(/^## (.+)/)
    if (head) sections[(name = head[1].trim().toLowerCase())] = { text: '', line: first + i + 1 }
    else if (name) sections[name].text += raw + '\n'
  })
  const section = (n: string): Section => sections[n] ?? { text: '', line: 1 }

  const id = String(settings.id)
  const items = (n: string, kind: Item['kind']): Item[] => {
    const s = section(n)
    return tableRows(s.text, s.line, file).map(({ line, cells: c }) => {
      const where = `${file}:${line}`
      for (const key of ['id', 'vietnamese', 'english', 'to', 'checked'])
        if (!c[key]) throw new Error(`${where} is missing "${key}"`)
      if (!['anyone', 'em', 'parents'].includes(c.to)) throw new Error(`${where} "to" is "${c.to}", expected anyone, em or parents`)
      if (!['yes', 'no'].includes(c.checked)) throw new Error(`${where} "checked" is "${c.checked}", expected yes or no`)
      return {
        id: c.id, kind, lesson: id, vi: c.vietnamese, en: c.english, say: c.say ?? '', to: c.to as To,
        accept: list(c.accept), sources: list(c.sources), checked: c.checked === 'yes', decoys: list(c.decoys), audio: null,
      }
    })
  }

  return {
    id, unit: Number(settings.unit), order: Number(settings.order), title: String(settings.title),
    names: (settings.names as string[] | undefined) ?? [],
    ...(settings.hello != null && { hello: String(settings.hello) }), ...(settings.bye != null && { bye: String(settings.bye) }),
    ...(settings.drill === 'tones' && { drill: 'tones' as const }),
    teach: section('teach').text.split(/^### /m).slice(1).map(card => {
      const [title, ...rest] = card.split('\n')
      return { title: title.trim(), body: rest.join('\n').trim() }
    }),
    items: [...items('words', 'word'), ...items('sentences', 'sentence')],
    handmade: parseQuestions(section('questions'), file),
    variants: parseTable(section('you may also hear').text, file).map(r => ({ vi: r.vietnamese, note: r.note })),
  }
}
