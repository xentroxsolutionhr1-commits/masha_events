import { Link } from 'react-router-dom'
import { usePublicContent, usePublicList } from '../services/publicData.js'
import { resolveMediaUrl } from '../services/mediaUrl.js'
import '@fontsource/cormorant-garamond/latin-400-italic.css'
import './OurGallerySection.css'
import floralStageArch from '../assets/gallery/floral-stage-arch.jpg'
import chickenRoastPlatter from '../assets/gallery/chicken-roast-platter.jpg'
import livePopcornCounter from '../assets/gallery/live-popcorn-counter.jpg'

const photos = [
  {
    name: 'decor',
    src: floralStageArch,
    alt: 'Floral wedding stage arch decoration with pink and white roses',
  },
  {
    name: 'cuisine',
    src: chickenRoastPlatter,
    alt: 'Signature spiced chicken roast prepared for catering service',
  },
  {
    name: 'counter',
    src: livePopcornCounter,
    alt: 'Live fresh popcorn counter setup for events and celebrations',
  },
]

const galleryContentDefaults = {
  'home.gallery.heading': 'OUR GALLERY',
  'home.gallery.subtitle': 'Celebrations, Gatherings and Memorable Moments.',
}

export default function OurGallerySection() {
  const galleryData = usePublicList('/public/gallery?placement=home-gallery', photos)
  const content = usePublicContent(galleryContentDefaults)
  const uploadedPhotos = galleryData.available
    ? galleryData.items
      .filter((photo) => photo.isPublished !== false)
      .map((photo, index) => ({
        ...photo,
        src: photo.image || photo.url || photo.path || photos[index]?.src,
        alt: photo.altText || photo.alt || photo.description || photos[index]?.alt || 'Masha catered event',
      }))
      .filter((photo) => photo.src)
    : []
  const displayPhotos = photos.map((photo, index) => {
    const assignedPhoto = uploadedPhotos[index]
    return assignedPhoto ? { ...photo, src: assignedPhoto.src, alt: assignedPhoto.alt } : photo
  })

  return (
    <section aria-labelledby="our-gallery-heading" className="our-gallery-section">
      <div className="our-gallery-container">
        <header className="our-gallery-intro">
          <div className="our-gallery-kicker">
            <span aria-hidden="true" />
            <h2 id="our-gallery-heading">{content['home.gallery.heading']}</h2>
            <span aria-hidden="true" />
          </div>
          <p className="our-gallery-subtitle">
            {content['home.gallery.subtitle']}
          </p>
        </header>

        <div className="our-gallery-photo-row" role="group" aria-label="Masha event gallery">
          {displayPhotos.map((photo, index) => (
            <figure
              className={`our-gallery-item our-gallery-item--${photo.name}`}
              key={photo.name}
            >
              <img
                src={resolveMediaUrl(photo.src)}
                alt={photo.alt}
                loading="lazy"
                decoding="async"
                onError={(event) => {
                  const fallbackSrc = photos[index]?.src
                  if (fallbackSrc && event.currentTarget.getAttribute('data-fallback-applied') !== 'true') {
                    event.currentTarget.setAttribute('data-fallback-applied', 'true')
                    event.currentTarget.src = fallbackSrc
                  }
                }}
              />
            </figure>
          ))}
        </div>
        <Link to="/events" className="our-gallery-link">
          <span>EXPLORE OUR GALLERY</span>
          <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  )
}
