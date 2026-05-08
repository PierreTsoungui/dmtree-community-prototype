// lib/constants/chat-rooms.ts
import { MessageCircle, Scale, Wrench } from 'lucide-react'

export const ROOM_CONFIG = {
  hoai: {
    icon: Scale,
    color: 'text-blue-700',
    bgColor: 'bg-blue-50',
    label: 'HOAI-Fragen'
  },
  mep: {
    icon: Wrench,
    color: 'text-green-700',
    bgColor: 'bg-green-50',
    label: 'MEP-Koordination'
  },
  general: {
    icon: MessageCircle,
    color: 'text-purple-700',
    bgColor: 'bg-purple-50',
    label: 'Allgemein'
  },
} as const

export function getRoomConfig(slug: string) {
  return ROOM_CONFIG[slug as keyof typeof ROOM_CONFIG] || {
    icon: MessageCircle,
    color: 'text-gray-700',
    bgColor: 'bg-gray-50',
    label: 'Chat'
  }
}