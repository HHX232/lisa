// Bake EXIF orientation into the pixels before the server converts the file to WebP.
export async function prepareProductImage(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const canvas = document.createElement('canvas')
  try {
    canvas.width = bitmap.width
    canvas.height = bitmap.height
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Не удалось обработать фото')
    context.drawImage(bitmap, 0, 0)
  } finally {
    bitmap.close()
  }

  const blob = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, file.type, 0.96))
  if (!blob) throw new Error('Не удалось сохранить фото')
  const name = blob.type === file.type ? file.name : file.name.replace(/\.[^.]+$/, '') + '.png'
  return new File([blob], name, { type: blob.type })
}
