import type { ObjectType } from '../types/api'

export const objectTypePresentation: Record<
  ObjectType,
  { label: string; badgeClass: string; markerColor: string }
> = {
  street_find: {
    label: 'Hallazgo',
    badgeClass: 'bg-primary-100 text-primary-800',
    markerColor: '#2e7d32',
  },
  giveaway: {
    label: 'Donación',
    badgeClass: 'bg-blue-100 text-blue-800',
    markerColor: '#1565c0',
  },
  swap: {
    label: 'Trueque',
    badgeClass: 'bg-orange-100 text-orange-800',
    markerColor: '#a34a00',
  },
  business_excess: {
    label: 'Empresa',
    badgeClass: 'bg-purple-100 text-purple-800',
    markerColor: '#6a1b9a',
  },
}
