import { describe, it, expect } from 'vitest'
import { filterPortfolioItems, stripHtml } from '../utils/portfolioSearch.js'

const makeItem = (title, text, tags) => ({
    locales: { title, text, tags }
})

const SAMPLE_ITEMS = [
    makeItem('BrainPulse', 'A <b>RESTful API</b> backend built with Node.js for high-performance data.', ['API', 'REST', 'Backend']),
    makeItem('MailM8', 'A cross-platform email client built with <b>Flutter</b>.', ['Flutter', 'E-mail', 'Communication']),
    makeItem('SmartCash', 'A finance website built using <b>Next.js</b> for budget tracking.', ['Next.js', 'Finance', 'Money']),
    makeItem('Soccer Analytics', 'An AI-powered analytics platform built with Python and TensorFlow.', ['AI', 'Prediction', 'Soccer']),
    makeItem('QuickDrop', 'A cross-platform delivery app with <b>real-time tracking</b>.', ['React Native', 'Delivery', 'Real-Time']),
    makeItem('Light Blue', 'A productivity app with cloud sync and collaboration features.', ['React', 'Organization', 'Notes']),
]

describe('stripHtml', () => {
    it('removes HTML tags from a string', () => {
        expect(stripHtml('<b>RESTful API</b>')).toBe('RESTful API')
    })

    it('handles strings with no HTML', () => {
        expect(stripHtml('plain text')).toBe('plain text')
    })

    it('handles empty string', () => {
        expect(stripHtml('')).toBe('')
    })

    it('handles null/undefined gracefully', () => {
        expect(stripHtml(null)).toBe('')
        expect(stripHtml(undefined)).toBe('')
    })
})

describe('filterPortfolioItems', () => {
    it('returns all items when query is empty', () => {
        expect(filterPortfolioItems(SAMPLE_ITEMS, '')).toHaveLength(SAMPLE_ITEMS.length)
    })

    it('returns all items when query is whitespace only', () => {
        expect(filterPortfolioItems(SAMPLE_ITEMS, '   ')).toHaveLength(SAMPLE_ITEMS.length)
    })

    it('returns all items when query is null', () => {
        expect(filterPortfolioItems(SAMPLE_ITEMS, null)).toHaveLength(SAMPLE_ITEMS.length)
    })

    it('matches items by title (case-insensitive)', () => {
        const results = filterPortfolioItems(SAMPLE_ITEMS, 'brainpulse')
        expect(results).toHaveLength(1)
        expect(results[0].locales.title).toBe('BrainPulse')
    })

    it('matches items by title regardless of case', () => {
        const lower = filterPortfolioItems(SAMPLE_ITEMS, 'mailm8')
        const upper = filterPortfolioItems(SAMPLE_ITEMS, 'MAILM8')
        expect(lower).toHaveLength(1)
        expect(lower).toEqual(upper)
    })

    it('matches items by tag (case-insensitive)', () => {
        const results = filterPortfolioItems(SAMPLE_ITEMS, 'flutter')
        expect(results).toHaveLength(1)
        expect(results[0].locales.title).toBe('MailM8')
    })

    it('matches items by description text, stripping HTML tags', () => {
        const results = filterPortfolioItems(SAMPLE_ITEMS, 'restful')
        expect(results).toHaveLength(1)
        expect(results[0].locales.title).toBe('BrainPulse')
    })

    it('matches items by partial tag text', () => {
        const results = filterPortfolioItems(SAMPLE_ITEMS, 'next')
        expect(results).toHaveLength(1)
        expect(results[0].locales.title).toBe('SmartCash')
    })

    it('returns empty array when nothing matches', () => {
        const results = filterPortfolioItems(SAMPLE_ITEMS, 'xyznonexistent')
        expect(results).toHaveLength(0)
    })

    it('returns multiple items when query matches several', () => {
        const results = filterPortfolioItems(SAMPLE_ITEMS, 'platform')
        expect(results.length).toBeGreaterThan(1)
    })

    it('matches items by description keyword inside HTML tags', () => {
        const results = filterPortfolioItems(SAMPLE_ITEMS, 'real-time')
        expect(results).toHaveLength(1)
        expect(results[0].locales.title).toBe('QuickDrop')
    })
})
