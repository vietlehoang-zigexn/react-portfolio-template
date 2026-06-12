export function stripHtml(html) {
    return html ? html.replace(/<[^>]+>/g, '') : ''
}

export function filterPortfolioItems(items, query) {
    if (!query || !query.trim()) return items
    const q = query.toLowerCase()
    return items.filter(item => {
        const title = (item.locales?.title || '').toLowerCase()
        const text = stripHtml(item.locales?.text || '').toLowerCase()
        const tags = (item.locales?.tags || []).map(t => t.toLowerCase())
        return title.includes(q) || text.includes(q) || tags.some(t => t.includes(q))
    })
}
