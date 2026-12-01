import type { Pet } from '../pets'

const images = `${import.meta.env.BASE_URL}pets/`

// Вымышленные профили, с которых начинается первое знакомство с приложением.
export const demoPets: Pet[] = [
  { id: 'demo-cat', name: 'Рыжик', species: 'cat', ageMonths: 36, weight: 4.6, demo: true, photo: images + 'cat.webp' },
  { id: 'demo-dog', name: 'Бруно', species: 'dog', ageMonths: 24, weight: 27, demo: true, photo: images + 'dog.webp' },
]
