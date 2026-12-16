import { v2 as cloudinary } from 'cloudinary'

function configureCloudinary() {
  const {
    CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET,
  } = process.env

  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) {
    throw new Error('Cloudinary is not configured. Check the Cloudinary environment variables.')
  }

  cloudinary.config({
    cloud_name: CLOUDINARY_CLOUD_NAME,
    api_key: CLOUDINARY_API_KEY,
    api_secret: CLOUDINARY_API_SECRET,
    secure: true,
  })

  return cloudinary
}

function authenticatedResult(client, result, resourceType, deliveryType) {
  if (deliveryType !== 'authenticated') return result

  const secureUrl = client.url(result.public_id, {
    resource_type: resourceType,
    type: 'authenticated',
    sign_url: true,
    secure: true,
    ...(result.format ? { format: result.format } : {}),
  })

  return { ...result, secure_url: secureUrl }
}

export function uploadBuffer(buffer, options = {}) {
  const client = configureCloudinary()
  const {
    resourceType,
    resource_type,
    type: deliveryType = 'authenticated',
    ...uploadOptions
  } = options

  const selectedResourceType = resourceType || resource_type || 'image'

  return new Promise((resolve, reject) => {
    const stream = client.uploader.upload_stream({
      folder: 'masha-catering',
      ...uploadOptions,
      resource_type: selectedResourceType,
      type: deliveryType,
    }, (error, result) => {
      if (error) return reject(error)
      try {
        resolve(authenticatedResult(client, result, selectedResourceType, deliveryType))
      } catch (urlError) {
        reject(urlError)
      }
    })

    stream.end(buffer)
  })
}

export async function uploadFile(filePath, options = {}) {
  const client = configureCloudinary()
  const {
    resourceType,
    resource_type,
    type: deliveryType = 'authenticated',
    ...uploadOptions
  } = options

  const selectedResourceType = resourceType || resource_type || 'video'

  const result = await client.uploader.upload(filePath, {
    folder: 'masha-catering',
    ...uploadOptions,
    resource_type: selectedResourceType,
    type: deliveryType,
  })

  return authenticatedResult(client, result, selectedResourceType, deliveryType)
}

export async function deleteAsset(
  publicId,
  resourceType = 'image',
  deliveryType = 'authenticated',
) {
  if (!publicId) return

  const client = configureCloudinary()

  return client.uploader.destroy(publicId, {
    resource_type: resourceType,
    type: deliveryType,
    invalidate: true,
  })
}
