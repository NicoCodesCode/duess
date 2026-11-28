import { describe, expect, it } from 'vitest'
import { parseQuickEntry } from '@/logic/parser'

const TODAY = '2026-11-27'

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
