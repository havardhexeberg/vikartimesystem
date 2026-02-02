import { UserRole, PositionStatus, BookingStatus } from "@prisma/client"

export interface VikarProfileData {
  id: string
  userId: string
  bio?: string | null
  address?: string | null
  postalCode?: string | null
  city?: string | null
  maxRadius: number
  latitude?: number | null
  longitude?: number | null
  isVerified: boolean
  isActive: boolean
  rating?: number | null
  totalBookings: number
}

export interface SchoolData {
  id: string
  name: string
  address: string
  postalCode: string
  city: string
  phone?: string | null
  email?: string | null
  latitude?: number | null
  longitude?: number | null
}

export interface PositionData {
  id: string
  schoolId: string
  school?: SchoolData
  title: string
  description?: string | null
  subject: string
  grade?: string | null
  date: Date
  startTime: string
  endTime: string
  requirements?: string | null
  hourlyRate?: number | null
  totalPay?: number | null
  status: PositionStatus
  publishedAt?: Date | null
  createdAt: Date
  bookings?: BookingData[]
}

export interface BookingData {
  id: string
  positionId: string
  vikarId: string
  status: BookingStatus
  bookedAt: Date
  confirmedAt?: Date | null
  position?: PositionData
}

export interface QualificationData {
  id: string
  subject: string
  level?: string | null
  institution?: string | null
  yearObtained?: number | null
}

export interface AvailabilityData {
  id: string
  date: Date
  isAvailable: boolean
  notes?: string | null
}

export interface NotificationData {
  id: string
  type: string
  title: string
  message: string
  link?: string | null
  isRead: boolean
  createdAt: Date
}

// Extend NextAuth types
declare module "next-auth" {
  interface Session {
    user: {
      id: string
      email: string
      name: string
      role: UserRole
      vikarProfile?: VikarProfileData | null
      schoolAdmins?: any[]
    }
  }

  interface User {
    id: string
    email: string
    name: string
    role: UserRole
    vikarProfile?: VikarProfileData | null
    schoolAdmins?: any[]
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string
    role: UserRole
    vikarProfile?: VikarProfileData | null
    schoolAdmins?: any[]
  }
}
