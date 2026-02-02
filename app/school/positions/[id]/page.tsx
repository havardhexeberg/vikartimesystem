import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { formatDate } from "@/lib/utils"
import { Calendar, MapPin, Clock, BookOpen, DollarSign, User } from "lucide-react"
import { redirect } from "next/navigation"
import Link from "next/link"

export default async function SchoolPositionDetailPage({
  params,
}: {
  params: { id: string }
}) {
  const session = await getServerSession(authOptions)

  if (!session?.user.schoolAdmins || session.user.schoolAdmins.length === 0) {
    redirect("/login")
  }

  const schoolAdmin = session.user.schoolAdmins[0]
  const schoolId = schoolAdmin.school.id

  const position = await prisma.position.findUnique({
    where: { id: params.id },
    include: {
      school: true,
      bookings: {
        include: {
          vikar: {
            include: {
              user: true,
              qualifications: true,
            },
          },
        },
      },
    },
  })

  if (!position || position.schoolId !== schoolId) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900">Oppdrag ikke funnet</h2>
        <p className="text-gray-600 mt-2">
          Dette oppdraget eksisterer ikke eller du har ikke tilgang til det.
        </p>
      </div>
    )
  }

  const booking = position.bookings[0]

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Back button */}
      <Link
        href="/school/dashboard"
        className="text-blue-600 hover:text-blue-700 text-sm"
      >
        ← Tilbake til dashboard
      </Link>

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
          </div>
          <div>
            {position.status === "OPEN" && (
              <span className="px-4 py-2 bg-orange-100 text-orange-700 font-medium rounded-lg">
                Ledig
              </span>
            )}
            {position.status === "BOOKED" && (
              <span className="px-4 py-2 bg-green-100 text-green-700 font-medium rounded-lg">
                Booket
              </span>
            )}
            {position.status === "COMPLETED" && (
              <span className="px-4 py-2 bg-blue-100 text-blue-700 font-medium rounded-lg">
                Fullført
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
      </div>

      {/* Booking Information */}
      {booking ? (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center">
            <User className="w-5 h-5 mr-2 text-green-600" />
            Vikar informasjon
          </h3>
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="space-y-3">
              <div>
                <span className="font-medium text-gray-700">Navn:</span>{" "}
                <span className="text-gray-900">{booking.vikar.user.name}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">E-post:</span>{" "}
                <span className="text-gray-900">{booking.vikar.user.email}</span>
              </div>
              {booking.vikar.user.phone && (
                <div>
                  <span className="font-medium text-gray-700">Telefon:</span>{" "}
                  <span className="text-gray-900">{booking.vikar.user.phone}</span>
                </div>
              )}
              {booking.vikar.qualifications.length > 0 && (
                <div>
                  <span className="font-medium text-gray-700 block mb-2">
                    Fagkompetanse:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {booking.vikar.qualifications.map((qual) => (
                      <span
                        key={qual.id}
                        className="px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full"
                      >
                        {qual.subject}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <div>
                <span className="font-medium text-gray-700">Booket:</span>{" "}
                <span className="text-gray-900">
                  {booking.bookedAt.toLocaleString("nb-NO")}
                </span>
              </div>
              {booking.vikar.totalBookings > 0 && (
                <div>
                  <span className="font-medium text-gray-700">
                    Tidligere oppdrag:
                  </span>{" "}
                  <span className="text-gray-900">
                    {booking.vikar.totalBookings}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Status</h3>
          <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
            <p className="text-orange-800">
              Dette oppdraget har ikke blitt booket ennå. Det er synlig for
              kvalifiserte vikarer.
            </p>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Handlinger</h3>
        <div className="space-x-3">
          {position.status === "OPEN" && (
            <button className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 transition">
              Avlys oppdrag
            </button>
          )}
          {position.status === "BOOKED" && (
            <button className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
              Marker som fullført
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
