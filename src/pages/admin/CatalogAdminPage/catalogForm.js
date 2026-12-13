import { CARD_RARITIES, CARD_TYPES } from '@/data/constants'

const IMAGE_BASE = 'https://images.pokemontcg.io'
const SET_ID_PATTERN = /^[a-z0-9]{2,12}$/
const NUMBER_PATTERN = /^[0-9]{1,4}[a-z]?$/i
const MAX_REFERENCE_PRICE = 100000000

function isValidUrl(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

export function buildImageUrls(setId, number) {
  const set = setId.trim().toLowerCase()
  const code = number.trim()
  return {
    imageSmall: `${IMAGE_BASE}/${set}/${code}.png`,
    imageLarge: `${IMAGE_BASE}/${set}/${code}_hires.png`,
  }
}

export function adjustedPrice(price, percent) {
  return Math.max(1000, Math.round((price * (1 + percent / 100)) / 1000) * 1000)
}

export function validateCardForm(form, sets) {
  const errors = {}
  const setId = form.setId.trim().toLowerCase()
  const price = Number(form.referencePrice)
  const setTotal = Number(form.setTotal)

  if (form.name.trim().length < 2) errors.name = 'Ingresá el nombre de la carta.'
  if (!SET_ID_PATTERN.test(setId)) errors.setId = 'Usá de 2 a 12 letras minúsculas o números (ej: base1, sv3pt5).'
  if (form.setName.trim().length < 2) errors.setName = 'Ingresá el nombre de la expansión.'
  if (!Number.isInteger(setTotal) || setTotal < 1 || setTotal > 999) errors.setTotal = 'Entre 1 y 999.'
  if (!NUMBER_PATTERN.test(form.number.trim())) errors.number = 'Número inválido (ej: 4, 215, 25a).'
  if (!CARD_TYPES.includes(form.type)) errors.type = 'Elegí un tipo.'
  if (!CARD_RARITIES.includes(form.rarity)) errors.rarity = 'Elegí una rareza.'
  if (!Number.isInteger(price) || price <= 0 || price > MAX_REFERENCE_PRICE) {
    errors.referencePrice = 'Ingresá un precio entero mayor a 0.'
  }
  if (form.imageSmall && !isValidUrl(form.imageSmall)) errors.imageSmall = 'URL inválida.'
  if (form.imageLarge && !isValidUrl(form.imageLarge)) errors.imageLarge = 'URL inválida.'

  const existingSet = sets.find((set) => set.id === setId)
  if (!errors.setId && existingSet && existingSet.name !== form.setName.trim()) {
    errors.setName = `La expansión ${setId} ya existe como "${existingSet.name}".`
  }
  return errors
}
