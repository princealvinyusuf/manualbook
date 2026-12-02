import { describe, expect, it } from 'vitest'
import { countSteps, guides, guidesFor } from './guides'

// Parse into the test document itself, so jest-dom accepts the elements.
function parse(html: string) {
  const container = document.createElement('div')
  container.innerHTML = html
  return container
}

describe('guide registry', () => {
  it('has unique ids and a valid visibility for every guide', () => {
    const ids = guides.map((guide) => guide.id)
    expect(new Set(ids).size).toBe(ids.length)
    guides.forEach((guide) => {
      expect(['public', 'restricted']).toContain(guide.visibility)
      expect(guide.title.trim()).not.toBe('')
    })
  })

  it('counts the steps of each guide', () => {
    expect(guides.map((guide) => countSteps(guide.html))).toEqual([5, 8])
  })

  it('shows restricted guides only after sign-in', () => {
    const publicIds = guides
      .filter((guide) => guide.visibility === 'public')
      .map((guide) => guide.id)
    expect(guidesFor(false).map((guide) => guide.id)).toEqual(publicIds)
    expect(guidesFor(true)).toHaveLength(guides.length)
  })

  it.each(guides.map((guide) => [guide.number, guide] as const))(
    'guide %s describes every figure for screen readers',
    (_number, guide) => {
      const document = parse(guide.html)
      const figures = document.querySelectorAll('figure')
      expect(figures.length).toBeGreaterThan(0)

      figures.forEach((figure) => {
        const screen = figure.querySelector('.kfig')
        expect(screen).toHaveAttribute('role', 'img')
        expect(screen?.getAttribute('aria-label')?.length).toBeGreaterThan(20)
        expect(figure.querySelector('figcaption')?.textContent).toMatch(
          /^Gambar \d+\.\d+\.\d+ /,
        )
      })
    },
  )

  it.each(guides.map((guide) => [guide.number, guide] as const))(
    'guide %s has no controls hidden inside its pictures',
    (_number, guide) => {
      const focusable = parse(guide.html).querySelectorAll(
        'button, a, input, select, textarea, label, [tabindex]',
      )
      expect(focusable).toHaveLength(0)
    },
  )

  it.each(guides.map((guide) => [guide.number, guide] as const))(
    'guide %s uses made-up data only',
    (_number, guide) => {
      const emails = guide.html.match(/[\w.+-]+@[\w.-]+\.\w+/g) ?? []
      expect(emails.length).toBeGreaterThan(0)
      emails.forEach((email) => expect(email).toMatch(/contoh/))
    },
  )
})
