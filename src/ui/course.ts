import raw from '../generated/course.json'
import type { Course, Item } from '../shared/types.ts'

const curly = (s: string) => s.replace(/"([^"]*)"/g, '“$1”').replaceAll("'", '’')
export const course: Course = JSON.parse(JSON.stringify(raw), (_, v) => typeof v === 'string' ? curly(v) : v)
const items = new Map(course.lessons.flatMap(l => l.items).map(i => [i.id, i]))
export const itemOf = (id: string): Item | undefined => items.get(id)
