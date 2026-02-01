'use client'

import { useEffect, useRef } from 'react'

type Marker = { lat: number; lng: number; title: string }

// eslint-disable-next-line @typescript-eslint/no-explicit-any
declare const google: any

export function Map({ markers, center, zoom = 13 }: { markers: Marker[]; center?: { lat: number; lng: number }; zoom?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const mapKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY

  useEffect(() => {
    if (!mapKey || !ref.current || typeof window === 'undefined') return

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const win = window as any
    if (!win.google) {
      const script = document.createElement('script')
      script.src = `https://maps.googleapis.com/maps/api/js?key=${mapKey}`
      script.async = true
      script.onload = () => initMap()
      document.head.appendChild(script)
    } else {
      initMap()
    }

    function initMap() {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const g = (window as any).google
      if (!g?.maps || !ref.current) return

      const mapCenter = center || (markers.length > 0 ? { lat: markers[0].lat, lng: markers[0].lng } : { lat: 49.8, lng: 15.5 })

      const map = new g.maps.Map(ref.current, { center: mapCenter, zoom, styles: darkMapStyle })

      markers.forEach(m => {
        new g.maps.Marker({ position: { lat: m.lat, lng: m.lng }, map, title: m.title })
      })

      if (markers.length > 1) {
        const bounds = new g.maps.LatLngBounds()
        markers.forEach(m => bounds.extend({ lat: m.lat, lng: m.lng }))
        map.fitBounds(bounds)
      }
    }
  }, [mapKey, markers, center, zoom])

  if (!mapKey) return null

  return <div ref={ref} className="w-full h-80 rounded-xl border border-border" />
}

const darkMapStyle = [
  { elementType: 'geometry', stylers: [{ color: '#212121' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#757575' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#212121' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#2c2c2c' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#000000' }] },
]
