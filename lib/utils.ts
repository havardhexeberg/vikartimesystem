import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date
  return d.toLocaleDateString('nb-NO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatTime(time: string): string {
  return time
}

export function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1)
  const dLon = deg2rad(lon2 - lon1)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) *
      Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const d = R * c // Distance in km
  return d
}

function deg2rad(deg: number): number {
  return deg * (Math.PI / 180)
}

export function getSubjectOptions(): string[] {
  return [
    'Matematikk',
    'Norsk',
    'Engelsk',
    'Naturfag',
    'Samfunnsfag',
    'Religion og etikk (KRLE)',
    'Kunst og håndverk',
    'Musikk',
    'Mat og helse',
    'Kroppsøving',
    'Tysk',
    'Fransk',
    'Spansk',
    'Programmering',
  ]
}

export function getGradeLevels(): string[] {
  return [
    '1. klasse',
    '2. klasse',
    '3. klasse',
    '4. klasse',
    '5. klasse',
    '6. klasse',
    '7. klasse',
    '8. klasse',
    '9. klasse',
    '10. klasse',
    'Alle trinn',
  ]
}
