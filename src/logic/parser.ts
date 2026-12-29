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
  ['tarea', 'homework'],
  ['examen', 'exam'],
  ['prueba', 'exam'],
  ['proyecto', 'project'],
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
  ['dom', 0],
  ['domingo', 0],
  ['lun', 1],
  ['lunes', 1],
  ['mar', 2],
  ['martes', 2],
  ['mie', 3],
  ['miercoles', 3],
  ['jue', 4],
  ['jueves', 4],
  ['vie', 5],
  ['viernes', 5],
  ['sab', 6],
  ['sabado', 6],
])

const MONTHS = new Map<string, number>([
  ['jan', 1],
  ['january', 1],
  ['feb', 2],
  ['february', 2],
  ['mar', 3],
  ['march', 3],
  ['apr', 4],
  ['april', 4],
  ['may', 5],
  ['jun', 6],
  ['june', 6],
  ['jul', 7],
  ['july', 7],
  ['aug', 8],
  ['august', 8],
  ['sep', 9],
  ['sept', 9],
  ['september', 9],
  ['oct', 10],
  ['october', 10],
  ['nov', 11],
  ['november', 11],
  ['dec', 12],
  ['december', 12],
  ['ene', 1],
  ['enero', 1],
  ['febrero', 2],
  ['marzo', 3],
  ['abr', 4],
  ['abril', 4],
  ['mayo', 5],
  ['junio', 6],
  ['julio', 7],
  ['ago', 8],
  ['agosto', 8],
  ['septiembre', 9],
  ['octubre', 10],
  ['noviembre', 11],
  ['dic', 12],
  ['diciembre', 12],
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

function matchKnownSubject(word: string, known: string[]): string | undefined {
  const lower = word.toLowerCase()
  const exact = known.find((s) => s.toLowerCase() === lower)
  if (exact) return exact
  if (lower.length < 3) return undefined
  const matches = known.filter((s) => s.toLowerCase().startsWith(lower))
  return matches.length === 1 ? matches[0] : undefined
}

function tokenize(text: string): string[] {
  return text
    .split(/\s+/)
    .map((w) => w.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, ''))
    .filter(Boolean)
}

function nextWeekday(target: number, today: string): string {
  const delta = (target - parseIso(today).getDay() + 7) % 7 || 7
  return addDays(today, delta)
}

function weekdayNextWeek(target: number, today: string): string {
  const daysToNextMonday = (8 - parseIso(today).getDay()) % 7 || 7
  const offsetFromMonday = (target + 6) % 7
  return addDays(today, daysToNextMonday + offsetFromMonday)
}

function monthDayToIso(month: number, day: number, today: string): string | undefined {
  const thisYear = Number(today.slice(0, 4))
  for (const year of [thisYear, thisYear + 1]) {
    const date = new Date(year, month - 1, day)
    if (date.getMonth() !== month - 1 || date.getDate() !== day) continue
    const iso = toIso(date)
    if (iso >= today) return iso
  }
  return undefined
}

function parseDay(word: string): number | undefined {
  const match = /^(\d{1,2})(st|nd|rd|th)?$/.exec(word)
  return match ? Number(match[1]) : undefined
}

interface DateMatch {
  date: string
  consumed: number
}
function parseDateAt(tokens: string[], i: number, today: string): DateMatch | undefined {
  const word = tokens[i]!
  const next = tokens[i + 1]
  const third = tokens[i + 2]

  if (/^\d{4}-\d{2}-\d{2}$/.test(word)) return { date: word, consumed: 1 }
  if (word === 'today' || word === 'hoy') return { date: today, consumed: 1 }
  if (word === 'tomorrow' || word === 'tmr' || word === 'manana')
    return { date: addDays(today, 1), consumed: 1 }

  if ((word === 'next' || word === 'proximo' || word === 'proxima') && next !== undefined) {
    const target = WEEKDAYS.get(next)
    if (target !== undefined) return { date: weekdayNextWeek(target, today), consumed: 2 }
  }

  if ((word === 'in' || word === 'en') && next !== undefined && /^\d+$/.test(next)) {
    const amount = Number(next)
    if (third === 'day' || third === 'days' || third === 'dia' || third === 'dias') {
      return { date: addDays(today, amount), consumed: 3 }
    }
    if (third === 'week' || third === 'weeks' || third === 'semana' || third === 'semanas') {
      return { date: addDays(today, amount * 7), consumed: 3 }
    }
  }

  const slash = /^(\d{1,2})\/(\d{1,2})$/.exec(word)
  if (slash) {
    const date = monthDayToIso(Number(slash[1]), Number(slash[2]), today)
    if (date) return { date, consumed: 1 }
  }

  const month = MONTHS.get(word)
  const dayAfter = next !== undefined ? parseDay(next) : undefined
  if (month !== undefined && dayAfter !== undefined) {
    const date = monthDayToIso(month, dayAfter, today)
    // With a day, "mar" means March. On its own it means martes (Tuesday).
    return date ? { date, consumed: 2 } : undefined
  }

  const weekday = WEEKDAYS.get(word)
  if (weekday !== undefined) return { date: nextWeekday(weekday, today), consumed: 1 }

  const dayFirst = parseDay(word)
  const monthWord = next === 'de' ? third : next
  const monthAfter = monthWord !== undefined ? MONTHS.get(monthWord) : undefined
  if (dayFirst !== undefined && monthAfter !== undefined) {
    const date = monthDayToIso(monthAfter, dayFirst, today)
    if (date) return { date, consumed: next === 'de' ? 3 : 2 }
  }

  return undefined
}

export function parseQuickEntry(
  text: string,
  today: string,
  knownSubjects: string[] = [],
): ParsedEntry {
  const result: ParsedEntry = {}
  const leftover: string[] = []

  const tokens = tokenize(text)
  // Fold only lookup keys; subject and title words keep their spelling.
  const keys = tokens.map((token) => token.toLowerCase().normalize('NFD').replace(/\p{M}/gu, ''))

  for (let i = 0; i < tokens.length; i++) {
    const word = tokens[i]!

    const type = TYPE_WORDS.get(keys[i]!)
    if (type && !result.type) {
      result.type = type
      continue
    }

    if (!result.dueDate) {
      const match = parseDateAt(keys, i, today)
      if (match) {
        result.dueDate = match.date
        i += match.consumed - 1
        continue
      }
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
