import { REVIEW_COMMENT_MAX_LENGTH } from '@/data/constants'

const MIN_LOW_RATING_COMMENT = 10

export function validateReview({ rating, comment = '' }) {
  const errors = {}
  const text = comment.trim()
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) errors.rating = 'Elegí de 1 a 5 estrellas.'
  if (text.length > REVIEW_COMMENT_MAX_LENGTH) errors.comment = `Máximo ${REVIEW_COMMENT_MAX_LENGTH} caracteres.`
  else if (rating >= 1 && rating <= 2 && text.length < MIN_LOW_RATING_COMMENT) {
    errors.comment = `Contanos qué pasó (al menos ${MIN_LOW_RATING_COMMENT} caracteres) para que la reseña sea útil.`
  }
  return errors
}
