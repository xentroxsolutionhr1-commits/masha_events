import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest } from '../services/api.js'
import { eventCategoryImages } from '../services/defaultImageAssets.js'
import { eventCategories } from '../services/eventCategories.js'
import { applyPageMetadata } from '../seo.js'
import { eventDate, PortfolioBreadcrumb, PortfolioImage } from './EventPortfolio.jsx'

const bundledCategoryEvents = {
  weddings: [
    { id: 'bundled-wedding-reception', slug: 'wedding-reception', title: 'Wedding Reception', shortDescription: 'Elegant dining and polished hospitality for a memorable wedding celebration.' },
    { id: 'bundled-wedding-celebration', slug: 'wedding-celebration', title: 'Wedding Celebration', shortDescription: 'Thoughtfully prepared cuisine and graceful arrangements for family and friends.' },
  ],
  'corporate-events': [
    { id: 'bundled-corporate-gala', slug: 'corporate-gala-dinner', title: 'Corporate Gala Dinner', shortDescription: 'A refined dining experience for company celebrations and formal gatherings.' },
    { id: 'bundled-conference-catering', slug: 'conference-catering', title: 'Conference Catering', shortDescription: 'Well-timed refreshments and meals for meetings and conferences.' },
  ],
  'private-events': [
    { id: 'bundled-garden-celebration', slug: 'garden-celebration', title: 'Garden Celebration', shortDescription: 'Fresh cuisine and welcoming service for a relaxed outdoor gathering.' },
    { id: 'bundled-private-gathering', slug: 'private-gathering', title: 'Private Gathering', shortDescription: 'Thoughtful catering for a meaningful celebration with your closest guests.' },
  ],
  'birthday-parties': [
    { id: 'bundled-milestone-birthday', slug: 'milestone-birthday-party', title: 'Milestone Birthday Party', shortDescription: 'A festive menu and beautiful arrangements for a special birthday.' },
    { id: 'bundled-birthday-dessert', slug: 'birthday-dessert-table', title: 'Birthday Dessert Table', shortDescription: 'A colorful dessert spread for a joyful birthday celebration.' },
  ],
}

function bundledCategory(slug) {
  const staticCategory = eventCategories.find((category) => category.slug === slug)
  if (!staticCategory) return null
  return {
    ...staticCategory,
    coverImage: eventCategoryImages[slug] || '',
  }
}

function CategoryListing({ slug }) {
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [location, setLocation] = useState('')
  useEffect(() => {
    let active = true
    Promise.all([
      apiRequest('/public/event-categories'),
      apiRequest(`/public/event-categories/${encodeURIComponent(slug)}/items`),
    ]).then(([categories, events]) => {
      if (!active) return
      const category = categories.find((item) => item.slug?.toLowerCase() === slug.toLowerCase()) ||
        categories.find((item) => item.slug === events[0]?.category?.slug) ||
        categories.find((item) => (item.title || item.name)?.toLowerCase() === slug.toLowerCase().replace(/[-_]+/g, ' '))
      if (category) {
        setData({ category, events })
      } else {
        const fallbackCategory = bundledCategory(slug)
        if (fallbackCategory) setData({ category: fallbackCategory, events: bundledCategoryEvents[slug] || [] })
        else setError('This event category is unavailable.')
      }
    }).catch((failure) => {
      if (!active) return
      const fallbackCategory = bundledCategory(slug)
      if (fallbackCategory) setData({ category: fallbackCategory, events: bundledCategoryEvents[slug] || [] })
      else setError(failure.status === 404 ? 'This event category is unavailable.' : 'Events could not be loaded. Please try again.')
    })
    return () => { active = false }
  }, [slug])

  const category = data?.category
  const title = category?.title || category?.name
  useEffect(() => {
    if (title) applyPageMetadata(window.location.pathname, { title: `${title} | Masha Catering & Events`, description: category.shortDescription || category.description, noindex: false })
    else if (error) applyPageMetadata(window.location.pathname, { noindex: true })
  }, [title, category, error])

  const locations = new Map()
  for (const event of data?.events || []) {
    if (event.location) locations.set(event.location.toLowerCase(), event.location)
  }
  const events = data?.events.filter((event) => !location || event.location?.toLowerCase() === location) || []

  return (
    <div className="portfolio-page">
      <PortfolioBreadcrumb category={title && { title }} />
      <Link className="portfolio-back" to="/events">Back to Our Works</Link>
      {error ? <p role="alert">{error}</p> : !category ? <p role="status">Loading events…</p> : (
        <>
          <h1>{title}</h1>
          {(category.shortDescription || category.description) && <p>{category.shortDescription || category.description}</p>}
          {data.events.length >= 3 && locations.size > 1 && (
            <label className="portfolio-filter">Location
              <select value={location} onChange={(event) => setLocation(event.target.value)}>
                <option value="">All locations</option>
                {[...locations].sort(([, a], [, b]) => a.localeCompare(b)).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
              </select>
            </label>
          )}
          {events.length ? (
            <div className="portfolio-grid">
              {events.map((event) => (
                <Link className="portfolio-card" to={`/events/${category.slug}/${event.slug}`} key={event.id}>
                  <span className="portfolio-card-cover"><PortfolioImage src={event.coverImage || event.galleryImages?.[0] || category.coverImage || category.image || eventCategoryImages[category.slug]} /></span>
                  <h2>{event.title}</h2>
                  {(event.location || event.venue) && <p>{[event.venue, event.location].filter(Boolean).join(', ')}</p>}
                  {eventDate(event.eventDate) && <p>{eventDate(event.eventDate)}</p>}
                  <span data-action>View Event <span aria-hidden="true">→</span></span>
                </Link>
              ))}
            </div>
          ) : <p>No events are currently published in this category.</p>}
        </>
      )}
    </div>
  )
}

export default function EventCategoryPage() {
  const { categorySlug } = useParams()
  return <CategoryListing key={categorySlug} slug={categorySlug} />
}
