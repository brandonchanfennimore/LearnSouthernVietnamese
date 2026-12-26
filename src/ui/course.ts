import data from '../generated/course.json'
import type { Course, Item } from '../shared/types.ts'

export const course = data as unknown as Course
const items = new Map(course.lessons.flatMap(l => l.items).map(i => [i.id, i]))
export const itemOf = (id: string): Item | undefined => items.get(id)
