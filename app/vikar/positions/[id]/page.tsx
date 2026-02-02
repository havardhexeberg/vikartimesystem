import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { formatDate } from "@/lib/utils"
import { Calendar, MapPin, Clock, BookOpen, DollarSign, AlertCircle } from "lucide-react"
import { BookPositionButton } from "@/components/vikar/BookPositionButton"
import { redirect } from "next/navigation"

export default async function PositionDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session?.user.vikarProfile) {
    redirect("/login")
  }

  const vikarProfile = await prisma.vikarProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      qualifications: true,
    },
  })

  const position = await prisma.position.findUnique({
    where: { id: params.id },
    include: {
      school: true,
      bookings: {
        include: {
          vikar: {
            include: {
              user: true,
            },
          },
        },
      },
    },
  })

  if (!position) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Oppdrag ikke funnet</h2>
        <p className="text-gray-600 mt-2">Dette oppdraget eksisterer ikke eller har blitt fjernet.</p>
      </div>
    )
  }

  const vikarSubjects = vikarProfile?.qualifications.map((q) => q.subject) || []
  const isQualified = vikarSubjects.includes(position.subject)
  const isBooked = position.status === "BOOKED"
  const isExpired = position.date < new Date()

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Back button */}
      <a
        href="/vikar/positions"
        className="text-blue-600 hover:text-blue-700 text-sm"
      >
        ← Tilbake til alle oppdrag
      </a>

      {/* Position Header */}
      <div className="bg-white rounded-lg shadow-sm p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {position.title}
            </h1>
            <div className="flex items-center text-lg text-gray-600">
              <MapPin className="w-5 h-5 mr-2" />
              {position.school.name}
            </div>
            <div className="text-sm text-gray-600 mt-1">
              {position.school.address}, {position.school.city}
            </div>
          </div>
          <div>
            {position.status === "OPEN" && (
              <span className="px-4 py-2 bg-green-100 text-green-700 font-medium rounded-lg">
                Ledig
              </span>
            )}
            {position.status === "BOOKED" && (
              <span className="px-4 py-2 bg-gray-100 text-gray-700 font-medium rounded-lg">
                Booket
              </span>
            )}
          </div>
        </div>

        {/* Key Info */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="flex items-center">
            <Calendar className="w-5 h-5 mr-2 text-blue-600" />
            <div>
              <div className="text-sm text-gray-600">Dato</div>
              <div className="font-semibold">{formatDate(position.date)}</div>
            </div>
          </div>
          <div className="flex items-center">
            <Clock className="w-5 h-5 mr-2 text-blue-600" />
            <div>
              <div className="text-sm text-gray-600">Tid</div>
              <div className="font-semibold">
                {position.startTime} - {position.endTime}
              </div>
            </div>
          </div>
          <div className="flex items-center">
            <BookOpen className="w-5 h-5 mr-2 text-blue-600" />
            <div>
              <div className="text-sm text-gray-600">Fag</div>
              <div className="font-semibold">{position.subject}</div>
            </div>
          </div>
          {position.totalPay && (
            <div className="flex items-center">
              <DollarSign className="w-5 h-5 mr-2 text-green-600" />
              <div>
                <div className="text-sm text-gray-600">Lønn</div>
                <div className="font-semibold">{position.totalPay} NOK</div>
              </div>
            </div>
          )}
        </div>

        {/* Warnings */}
        {!isQualified && position.status === "OPEN" && (
          <div className="mb-6 p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-orange-600 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-orange-900">
                  Du mangler kvalifikasjon for dette faget
                </div>
                <div className="text-sm text-orange-800 mt-1">
                  Dette oppdraget krever kompetanse i {position.subject}, som ikke er lagt til i din profil.
                </div>
              </div>
            </div>
          </div>
        )}

        {isExpired && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-start">
              <AlertCircle className="w-5 h-5 text-red-600 mr-2 flex-shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-red-900">
                  Dette oppdraget har utgått
                </div>
                <div className="text-sm text-red-800 mt-1">
                  Datoen for dette oppdraget har passert.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Description */}
        {position.description && (
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Beskrivelse</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{position.description}</p>
          </div>
        )}

        {/* Requirements */}
        {position.requirements && (
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Krav og kompetanse</h3>
            <p className="text-gray-700 whitespace-pre-wrap">{position.requirements}</p>
          </div>
        )}

        {/* Grade */}
        {position.grade && (
          <div className="mb-6">
            <h3 className="font-semibold text-gray-900 mb-2">Klassetrinn</h3>
            <p className="text-gray-700">{position.grade}</p>
          </div>
        )}

        {/* Book Button */}
        {position.status === "OPEN" && !isExpired && (
          <div className="pt-6 border-t border-gray-200">
            <BookPositionButton
              positionId={position.id}
              isQualified={isQualified}
            />
          </div>
        )}

        {isBooked && position.bookings.length > 0 && (
          <div className="pt-6 border-t border-gray-200">
            <div className="text-gray-700">
              Dette oppdraget er allerede booket av{" "}
              {position.bookings[0].vikar.user.name}.
            </div>
          </div>
        )}
      </div>

      {/* School Contact */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Kontaktinformasjon</h3>
        <div className="space-y-2 text-gray-700">
          <div>
            <span className="font-medium">Skole:</span> {position.school.name}
          </div>
          {position.school.phone && (
            <div>
              <span className="font-medium">Telefon:</span> {position.school.phone}
            </div>
          )}
          {position.school.email && (
            <div>
              <span className="font-medium">E-post:</span> {position.school.email}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
