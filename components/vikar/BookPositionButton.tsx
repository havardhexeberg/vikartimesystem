"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { AlertTriangle, CheckCircle } from "lucide-react"

interface BookPositionButtonProps {
  positionId: string
  isQualified: boolean
}

export function BookPositionButton({
  positionId,
  isQualified,
}: BookPositionButtonProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleBook = async () => {
    setLoading(true)

    try {
      const response = await fetch("/api/vikar/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ positionId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Feil ved booking av oppdrag")
      }

      // Success! Redirect to dashboard
      router.push("/vikar/dashboard?booked=true")
      router.refresh()
    } catch (error: any) {
      alert(error.message || "Noe gikk galt. Prøv igjen.")
      setLoading(false)
      setShowConfirm(false)
    }
  }

  if (!showConfirm) {
    return (
      <div>
        {!isQualified && (
          <div className="mb-4 p-3 bg-orange-50 border border-orange-200 rounded-lg text-sm text-orange-800">
            <AlertTriangle className="w-4 h-4 inline mr-2" />
            Merk: Du mangler registrert fagkompetanse for dette faget
          </div>
        )}
        <button
          onClick={() => setShowConfirm(true)}
          className="w-full md:w-auto px-8 py-4 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold text-lg"
        >
          Book dette oppdraget
        </button>
      </div>
    )
  }

  return (
    <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
      <div className="flex items-start mb-4">
        <CheckCircle className="w-6 h-6 text-blue-600 mr-3 flex-shrink-0 mt-0.5" />
        <div>
          <h4 className="font-semibold text-gray-900 mb-2">
            Bekreft booking
          </h4>
          <p className="text-sm text-gray-700">
            Ved å bekrefte denne bookingen forplikter du deg til å utføre
            vikaroppdraget på angitt dato og tid. Skolen vil motta en
            bekreftelse og dine kontaktopplysninger.
          </p>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          onClick={handleBook}
          disabled={loading}
          className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition font-medium"
        >
          {loading ? "Booker..." : "Bekreft og book"}
        </button>
        <button
          onClick={() => setShowConfirm(false)}
          disabled={loading}
          className="px-6 py-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition"
        >
          Avbryt
        </button>
      </div>
    </div>
  )
}
