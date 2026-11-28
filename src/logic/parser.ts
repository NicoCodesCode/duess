import type { TaskType } from '@/types/task'

export interface ParsedEntry {
  subject?: string
  title?: string
  type?: TaskType
  dueDate?: string
}

const TYPE_WORDS = new Map<string, TaskType>([
  ['hw', 'homework'],
  ['homework', 'homework'],
  ['assignment', 'homework'],
  ['exam', 'exam'],
  ['test', 'exam'],
  ['quiz', 'exam'],
  ['project', 'project'],
  ['proj', 'project'],
])

const WEEKDAYS = new Map<string, number>([
  ['sun', 0],
  ['sunday', 0],
  ['mon', 1],
  ['monday', 1],
  ['tue', 2],
  ['tues', 2],
  ['tuesday', 2],
  ['wed', 3],
  ['wednesday', 3],
  ['thu', 4],
  ['thur', 4],
  ['thurs', 4],
  ['thursday', 4],
  ['fri', 5],
  ['friday', 5],
  ['sat', 6],
  ['saturday', 6],
])

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1)

function parseIso(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}

function toIso(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${month}-${day}`
}

function addDays(iso: string, days: number): string {
  const date = parseIso(iso)
  date.setDate(date.getDate() + days)
  return toIso(date)
}

function resolveDate(word: string, today: string): string | undefined {
  if (/^\d{4}-\d{2}-\d{2}$/.test(word)) return word
  if (word === 'today') return today
  if (word === 'tomorrow' || word === 'tmr') return addDays(today, 1)

  const target = WEEKDAYS.get(word)
  if (target === undefined) return undefined
  const delta = (target - parseIso(today).getDay() + 7) % 7 || 7
  return addDays(today, delta)
}

function matchKnownSubject(word: string, known: string[]): string | undefined {
  const lower = word.toLowerCase()
  const exact = known.find((s) => s.toLowerCase() === lower)
  if (exact) return exact
  if (lower.length < 3) return undefined
  const matches = known.filter((s) => s.toLowerCase().startsWith(lower))
  return matches.length === 1 ? matches[0] : undefined
}

export function parseQuickEntry(
  text: string,
  today: string,
  knownSubjects: string[] = [],
): ParsedEntry {
  const result: ParsedEntry = {}
  const leftover: string[] = []

  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    const key = word.toLowerCase()

    const type = TYPE_WORDS.get(key)
    if (type && !result.type) {
      result.type = type
      continue
    }

    const date = resolveDate(key, today)
    if (date && !result.dueDate) {
      result.dueDate = date
      continue
    }

    leftover.push(word)
  }

  let subjectIndex = leftover.findIndex((w) => matchKnownSubject(w, knownSubjects))
  if (subjectIndex === -1 && leftover.length > 0) subjectIndex = 0

  if (subjectIndex !== -1) {
    const word = leftover[subjectIndex]!
    result.subject = matchKnownSubject(word, knownSubjects) ?? capitalize(word)
    leftover.splice(subjectIndex, 1)
  }

  const title = leftover.join(' ')
  if (title) {
    result.title = capitalize(title)
  } else if (result.subject && result.type) {
    result.title = `${result.subject} ${result.type}`
  }

  return result
}
