import { describe, expect, it } from 'vitest'
import { parseQuickEntry } from '@/logic/parser'

const TODAY = '2026-11-27'
const WED = '2026-12-02'

describe('parseQuickEntry', () => {
  it('parses subject, type and weekday', () => {
    expect(parseQuickEntry('chem hw fri', TODAY)).toEqual({
      subject: 'Chem',
      type: 'homework',
      dueDate: '2026-12-04',
      title: 'Chem homework',
    })
  })

  it('expands a unique prefix to a known subject', () => {
    expect(parseQuickEntry('chem hw fri', TODAY, ['Chemistry', 'Math'])).toEqual({
      subject: 'Chemistry',
      type: 'homework',
      dueDate: '2026-12-04',
      title: 'Chemistry homework',
    })
  })

  it('falls back to the first word when a prefix is ambiguous', () => {
    expect(parseQuickEntry('che hw', TODAY, ['Chemistry', 'Chess']).subject).toBe('Che')
  })

  it('uses leftover words as the title', () => {
    expect(parseQuickEntry('math ch5 worksheet tomorrow', TODAY)).toEqual({
      subject: 'Math',
      title: 'Ch5 worksheet',
      dueDate: '2026-11-28',
    })
  })

  it('is case-insensitive', () => {
    expect(parseQuickEntry('Bio EXAM Monday', TODAY)).toEqual({
      subject: 'Bio',
      type: 'exam',
      dueDate: '2026-11-30',
      title: 'Bio exam',
    })
  })

  it.each([
    ['hw', 'homework'],
    ['assignment', 'homework'],
    ['test', 'exam'],
    ['quiz', 'exam'],
    ['proj', 'project'],
  ])('maps "%s" to %s', (word, type) => {
    expect(parseQuickEntry(`art ${word}`, TODAY).type).toBe(type)
  })

  describe('dates', () => {
    it('"today" is today', () => {
      expect(parseQuickEntry('art hw today', TODAY).dueDate).toBe(TODAY)
    })

    it('a weekday matching today means next week', () => {
      expect(parseQuickEntry('art hw fri', TODAY).dueDate).toBe('2026-12-04')
    })

    it('"tmr" crosses a year boundary', () => {
      expect(parseQuickEntry('art hw tmr', '2026-12-31').dueDate).toBe('2027-01-01')
    })

    it('accepts an ISO date as is', () => {
      expect(parseQuickEntry('art hw 2027-02-03', TODAY).dueDate).toBe('2027-02-03')
    })
  })

  it('returns an empty object for empty or whitespace input', () => {
    expect(parseQuickEntry('', TODAY)).toEqual({})
    expect(parseQuickEntry('   ', TODAY)).toEqual({})
  })

  it('does not treat Object.prototype names as keywords', () => {
    expect(parseQuickEntry('constructor', TODAY)).toEqual({ subject: 'Constructor' })
  })
})

describe('punctuation', () => {
  it('ignores punctuation around words', () => {
    expect(parseQuickEntry('chem, hw. fri!', TODAY)).toEqual({
      subject: 'Chem',
      type: 'homework',
      dueDate: '2026-12-04',
      title: 'Chem homework',
    })
  })
})

describe('date phrases', () => {
  it.each([
    ['next mon', TODAY, '2026-11-30'],
    ['next fri', TODAY, '2026-12-04'],
    ['fri', WED, '2026-12-04'],
    ['next fri', WED, '2026-12-11'],
    ['in 1 day', TODAY, '2026-11-28'],
    ['in 3 days', TODAY, '2026-11-30'],
    ['in 2 weeks', TODAY, '2026-12-11'],
    ['dec 5', TODAY, '2026-12-05'],
    ['5 dec', TODAY, '2026-12-05'],
    ['december 5th', TODAY, '2026-12-05'],
    ['12/5', TODAY, '2026-12-05'],
    ['nov 27', TODAY, '2026-11-27'],
    ['nov 20', TODAY, '2027-11-20'],
    ['jan 3', '2026-12-31', '2027-01-03'],
  ])('"%s" from %s gives %s', (phrase, today, expected) => {
    expect(parseQuickEntry(`art hw ${phrase}`, today).dueDate).toBe(expected)
  })

  it('ignores impossible dates', () => {
    expect(parseQuickEntry('art hw feb 30', TODAY).dueDate).toBeUndefined()
  })

  it('keeps the rest as the title', () => {
    expect(parseQuickEntry('math in 3 days ch5 worksheet', TODAY)).toEqual({
      subject: 'Math',
      title: 'Ch5 worksheet',
      dueDate: '2026-11-30',
    })
  })
})

it('pulls a known-subject word out of the title', () => {
  expect(parseQuickEntry('review math notes', TODAY, ['Math'])).toEqual({
    subject: 'Math',
    title: 'Review notes',
  })
})

describe('multi-word subjects', () => {
  it('recognises a multi-word subject in the middle', () => {
    expect(parseQuickEntry('computer science hw fri', TODAY, ['Computer Science', 'Math'])).toEqual({
      subject: 'Computer Science',
      type: 'homework',
      dueDate: '2026-12-04',
      title: 'Computer Science homework',
    })
  })

  it('recognises a multi-word subject at the start', () => {
    expect(parseQuickEntry('hw fri computer science', TODAY, ['Computer Science', 'Math'])).toEqual({
      subject: 'Computer Science',
      type: 'homework',
      dueDate: '2026-12-04',
      title: 'Computer Science homework',
    })
  })

  it('still recognises a single-word subject', () => {
    expect(parseQuickEntry('review math notes', TODAY, ['Computer Science', 'Math'])).toEqual({
      subject: 'Math',
      title: 'Review notes',
    })
  })

  it('prefers the longest known subject on overlap', () => {
    expect(
      parseQuickEntry('computer science hw', TODAY, ['Computer', 'Computer Science']).subject,
    ).toBe('Computer Science')
  })

  it('claims a subject that contains a keyword before the keyword is read', () => {
    expect(parseQuickEntry('test prep tomorrow', TODAY, ['Test Prep']).subject).toBe('Test Prep')
  })

  it('matches multi-word subjects case-insensitively and returns the student spelling', () => {
    expect(parseQuickEntry('PHYSICAL EDUCATION hw', TODAY, ['Physical Education']).subject).toBe(
      'Physical Education',
    )
  })
})
