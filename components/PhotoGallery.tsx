'use client'

import Image from 'next/image'
import { useState } from 'react'

export function PhotoGallery({ photos }: { photos: unknown }) {
  const [lightbox, setLightbox] = useState<number | null>(null)
  const photoArray = Array.isArray(photos) ? (photos as string[]) : []

  if (photoArray.length === 0) return null

  return (
    <>
      <div className={`grid gap-2 ${photoArray.length === 1 ? 'grid-cols-1' : photoArray.length === 2 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {photoArray.slice(0, 3).map((url, i) => (
          <button key={i} onClick={() => setLightbox(i)} className="relative aspect-video rounded-lg overflow-hidden">
            <Image src={url} alt={`Foto ${i + 1}`} fill className="object-cover hover:scale-105 transition" sizes="(max-width: 768px) 100vw, 33vw" />
          </button>
        ))}
      </div>

      {lightbox !== null && (
        <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setLightbox(null)}>
          <button className="absolute top-4 right-4 text-white text-3xl" onClick={() => setLightbox(null)}>&times;</button>
          <div className="relative w-full max-w-4xl aspect-video">
            <Image src={photoArray[lightbox]} alt="Foto" fill className="object-contain" sizes="100vw" />
          </div>
        </div>
      )}
    </>
  )
}
