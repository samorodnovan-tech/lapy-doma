export type Point = { lat: number; lng: number }

export const districts = {
  all: { label: 'Вся Аланья', center: { lat: 36.518, lng: 32.051 } },
  mahmutlar: { label: 'Махмутлар', center: { lat: 36.481, lng: 32.103 } },
  oba: { label: 'Оба', center: { lat: 36.541, lng: 32.042 } },
  saray: { label: 'Сарай', center: { lat: 36.550, lng: 31.988 } },
  kestel: { label: 'Кестель', center: { lat: 36.5073, lng: 32.0784 } },
} satisfies Record<string, { label: string; center: Point }>

export type District = keyof typeof districts

export type PetShop = Point & {
  id: string
  name: string
  address: string
  district: Exclude<District, 'all'>
  source: string
}

export const defaultDistrict: District = 'mahmutlar'

export const alanyaShops: PetShop[] = [
  {
    id: 'can-pet-shop',
    name: 'Can Pet Shop Mahmutlar',
    address: 'Mehmet Çakır Cd. No: 11A',
    district: 'mahmutlar',
    lat: 36.480394, lng: 32.106659,
    source: 'https://yandex.com.tr/maps/org/can_pet_shop_mahmutlar/149671229617/',
  },
  {
    id: 'mahmutlar-pet-store',
    name: 'Mahmutlar Pet Store',
    address: 'Atatürk Cd. No: 110',
    district: 'mahmutlar',
    lat: 36.488203, lng: 32.100954,
    source: 'https://pawgeo.com/place/mahmutlar-pet-store',
  },
  {
    id: 'pet-go',
    name: 'Pet Go Pet Market',
    address: 'Barbaros Cd., Keçiören Sitesi D: 210A/A',
    district: 'mahmutlar',
    lat: 36.473672, lng: 32.112458,
    source: 'https://alanyaveterineri.com/en/v/pet-go-pet-market.html',
  },
  {
    id: 'sevimli-patiler',
    name: 'Sevimli Patiler PetShop',
    address: 'Mehmet Çakır Cd., Çağlayan Sitesi',
    district: 'mahmutlar',
    lat: 36.479072, lng: 32.105483,
    source: 'https://pawgeo.com/place/sevimli-patiler-petshop',
  },
  {
    id: 'sunset',
    name: 'Sunset Pet Shop',
    address: 'Eski Gazipaşa Cd. No: 21',
    district: 'oba',
    lat: 36.537917, lng: 32.043734,
    source: 'https://yandex.com.tr/maps/org/sunset_pet_shop/59766168050/',
  },
  {
    id: 'alfa',
    name: 'Alfa Pet Shop',
    address: 'Kıvrasıllar Sk. No: A15, Sun Palace River',
    district: 'oba',
    lat: 36.544429, lng: 32.040992,
    source: 'https://patipusula.com/pet-shoplar/alanya/alfa-pet-shop/',
  },
  {
    id: 'pinar',
    name: 'Pınar Pet Shop',
    address: 'Galatasaray Cd. No: 42A',
    district: 'saray',
    lat: 36.550148, lng: 31.988388,
    source: 'https://yandex.com.tr/maps/org/pinar_pet_shop/128471726910/',
  },
]
