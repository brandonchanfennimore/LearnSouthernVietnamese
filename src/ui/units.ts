import type { TeacherId } from '../art/teachers.ts'

export const UNITS: { n: number; title: string; teacher: TeacherId; name: string }[] = [
  { n: 1, title: 'Sounds, tones and greetings', teacher: 'cas', name: 'Cát-sét' },
  { n: 2, title: 'Family and what to call people', teacher: 'nghe', name: 'Nghé' },
  { n: 3, title: 'Food and mealtimes', teacher: 'hutieu', name: 'Thầy Hủ Tiếu' },
  { n: 4, title: 'Routine, time and plans', teacher: 'ti', name: 'Tí Xe Ôm' },
  { n: 5, title: 'Home, chores and helping', teacher: 'com', name: 'Cơm' },
  { n: 6, title: 'Health and feelings', teacher: 'xoai', name: 'Xoài' },
  { n: 7, title: 'Work, weekends and stories', teacher: 'sau', name: 'Sáu Sấu' },
  { n: 8, title: 'Visits, Tết and celebrations', teacher: 'thanh', name: 'Thanh' },
]
export const unitOf = (n: number) => UNITS.find(u => u.n === n) ?? UNITS[0]
