/**
 * Punto de acceso único a la capa de servicios.
 *
 * Las páginas y componentes visuales no deben importar servicios directamente:
 * el estado global (src/context) es el único consumidor de estos módulos.
 */

export * as authService from './authService'
export * as storageService from './storageService'
export * as skillsService from './skillsService'
export * as proposalsService from './proposalsService'
export * as sessionsService from './sessionsService'
export * as reviewsService from './reviewsService'
export * as profileService from './profileService'
export * as studentsService from './studentsService'
