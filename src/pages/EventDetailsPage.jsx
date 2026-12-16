import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { apiRequest } from '../services/api.js'
import { applyPageMetadata } from '../seo.js'
import { eventCategories } from '../services/eventCategories.js'
import { eventCategoryImages, serviceImages } from '../services/defaultImageAssets.js'
import { EventPresentation, PortfolioBreadcrumb } from './EventPortfolio.jsx'

function bundledEvent(categorySlug, eventSlug) {
  const category = eventCategories.find((item) => item.slug === categorySlug)
  if (!category) return null
  const title = eventSlug
    .split('-')
    .filter(Boolean)
    .map((word) => `${word[0].toUpperCase()}${word.slice(1)}`)
    .join(' ')
  const coverImage = eventCategoryImages[categorySlug] ||
    serviceImages[categorySlug.replace(/-events$/, '-events')] ||
    ''
  return {
    id: `bundled-${eventSlug}`,
    title,
    slug: eventSlug,
    category: { title: category.title, slug: category.slug },
    shortDescription: `Explore our ${category.title.toLowerCase()} catering and event arrangements.`,
    description: 'Thoughtfully prepared cuisine, polished presentation and attentive hospitality for your special occasion.',
    coverImage,
    galleryImages: [],
    galleryCaptions: [],
    videos: [],
  }
}

function EventDetails({ categorySlug, eventSlug }) {
  const [event, setEvent] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    apiRequest(`/public/event-categories/${encodeURIComponent(categorySlug)}/items/${encodeURIComponent(eventSlug)}`)
      .then((data) => { if (active) setEvent(data) })
      .catch((failure) => {
        if (!active) return
        const fallback = bundledEvent(categorySlug, eventSlug)
        if (fallback) setEvent(fallback)
        else setError(failure.status === 404 ? 'This event is unavailable.' : 'The event could not be loaded. Please try again.')
      })
    return () => { active = false }
  }, [categorySlug, eventSlug])

  useEffect(() => {
    if (event) applyPageMetadata(window.location.pathname, { title: `${event.title} | Masha Catering & Events`, description: event.shortDescription || event.description })
    else if (error) applyPageMetadata(window.location.pathname, { noindex: true })
  }, [event, error])

  const categoryPath = `/events/${event?.category?.slug || categorySlug}`
  const bookingUrl = event && `/book-event?${new URLSearchParams({ eventType: event.category?.title || '', eventTitle: event.title })}`
  return (
    <div className="portfolio-page">
      <PortfolioBreadcrumb category={event?.category} title={event?.title} />
      {error ? <><p role="alert">{error}</p><Link className="portfolio-back" to={categoryPath}>Back to category</Link></> :
        !event ? <p role="status">Loading event…</p> :
        <>
          <EventPresentation event={event} backLink={<Link className="portfolio-back" to={categoryPath}>Back to {event.category?.title || 'events'}</Link>} />
          <Link className="portfolio-book" to={bookingUrl}>Plan This Event</Link>
        </>}
    </div>
  )
}

export default function EventDetailsPage() {
  const { categorySlug, eventSlug } = useParams()
  return <EventDetails key={`${categorySlug}/${eventSlug}`} categorySlug={categorySlug} eventSlug={eventSlug} />
}
