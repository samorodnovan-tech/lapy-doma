export async function preparePhoto(file: File): Promise<string> {
  if (file.size > 20 * 1024 * 1024) throw new Error('Выберите фото размером до 20 МБ.')

  const photoUrl = URL.createObjectURL(file)
  try {
    const image = new Image()
    image.src = photoUrl
    try {
      await image.decode()
    } catch {
      throw new Error('Не удалось открыть фото. Попробуйте формат JPEG, PNG или WebP.')
    }

    const scale = Math.min(1, 720 / Math.max(image.naturalWidth, image.naturalHeight))
    const canvas = document.createElement('canvas')
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Не удалось подготовить фото. Попробуйте другое изображение.')
    context.drawImage(image, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/webp', 0.82)
  } finally {
    URL.revokeObjectURL(photoUrl)
  }
}
