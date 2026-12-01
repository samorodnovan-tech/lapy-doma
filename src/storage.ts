import { demoPets } from './data/demoPets'
import { isFeedingPlan } from './feeding'
import { restoreHealth } from './health'
import type { Pet } from './pets'

export type PetState = { pets: Pet[]; selectedId: string | null }

const storageKey = 'lapy-doma:pets:v1'

export function activePet({ pets, selectedId }: PetState) {
  return pets.find((pet) => pet.id === selectedId) ?? pets[0]
}

function validPet(pet: unknown): pet is Pet {
  if (typeof pet !== 'object' || pet === null) return false
  const value = pet as Partial<Pet>
  return typeof value.id === 'string' && typeof value.name === 'string' &&
    (value.species === 'cat' || value.species === 'dog') &&
    typeof value.ageMonths === 'number' && Number.isInteger(value.ageMonths) && value.ageMonths >= 0 &&
    typeof value.weight === 'number' && Number.isFinite(value.weight) && value.weight > 0
}

export function loadState(): { state: PetState; error: string } {
  try {
    const stored = localStorage.getItem(storageKey)
    if (stored === null) return { state: { pets: demoPets, selectedId: demoPets[0].id }, error: '' }
    const parsed = JSON.parse(stored)
    if (!Array.isArray(parsed?.pets) || !parsed.pets.every(validPet)) throw new Error()
    const pets = parsed.pets.map(({ feeding, health, ...pet }: Pet) => ({
      ...pet,
      feeding: isFeedingPlan(feeding) ? feeding : undefined,
      health: restoreHealth(health),
    }))
    const state: PetState = { pets, selectedId: parsed.selectedId }
    return { state: { ...state, selectedId: activePet(state)?.id ?? null }, error: '' }
  } catch {
    return {
      state: { pets: [], selectedId: null },
      error: 'Не удалось прочитать данные. Проверьте доступ к хранилищу в настройках браузера.',
    }
  }
}

export function saveState(state: PetState) {
  localStorage.setItem(storageKey, JSON.stringify(state))
}

export function newRecordId() {
  return Array.from(crypto.getRandomValues(new Uint32Array(4)), (part) => part.toString(36)).join('-')
}
