import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { formatDate } from "@/lib/utils"
import { Calendar, MapPin, Clock, BookOpen, CheckCircle, AlertCircle } from "lucide-react"

export default async function SchoolDashboard() {
  const session = await getServerSession(authOptions)

  if (!session?.user.schoolAdmins || session.user.schoolAdmins.length === 0) {
    return <div>Feil: Ingen skole tilknyttet denne brukeren</div>
  }

  const schoolAdmin = session.user.schoolAdmins[0]
  const schoolId = schoolAdmin.school.id

  // Get school with positions
  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    include: {
      positions: {
        include: {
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
        orderBy: {
          date: "desc",
        },
        take: 20,
      },
    },
  })

  if (!school) {
    return <div>Feil: Skole ikke funnet</div>
  }

  const openPositions = school.positions.filter((p) => p.status === "OPEN")
  const bookedPositions = school.positions.filter((p) => p.status === "BOOKED")
  const completedPositions = school.positions.filter((p) => p.status === "COMPLETED")

  const upcomingPositions = school.positions.filter(
    (p) => p.date >= new Date() && p.status !== "CANCELLED"
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{school.name}</h1>
        <p className="text-gray-600 mt-2">
          {school.address}, {school.city}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Ledige oppdrag</div>
          <div className="text-3xl font-bold text-orange-600">
            {openPositions.length}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Bookede oppdrag</div>
          <div className="text-3xl font-bold text-green-600">
            {bookedPositions.length}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Fullførte oppdrag</div>
          <div className="text-3xl font-bold text-blue-600">
            {completedPositions.length}
          </div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-sm">
          <div className="text-sm text-gray-600 mb-1">Kommende oppdrag</div>
          <div className="text-3xl font-bold text-purple-600">
            {upcomingPositions.length}
          </div>
        </div>
      </div>

      {/* Quick Action */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg p-8">
        <h2 className="text-2xl font-bold mb-2">Trenger du en vikar?</h2>
        <p className="mb-4 opacity-90">
          Opprett et nytt vikaroppdrag og få kvalifiserte søkere umiddelbart
        </p>
        <Link
          href="/school/positions/new"
          className="inline-block px-6 py-3 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition"
        >
          Opprett nytt oppdrag
        </Link>
      </div>

      {/* Recent Positions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Alle vikaroppdrag</h2>
          <Link
            href="/school/positions"
            className="text-sm text-blue-600 hover:text-blue-700"
          >
            Se alle →
          </Link>
        </div>

        {school.positions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">
              Du har ikke opprettet noen vikaroppdrag ennå
            </p>
            <Link
              href="/school/positions/new"
              className="inline-block px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Opprett ditt første oppdrag
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {school.positions.slice(0, 10).map((position) => (
              <div
                key={position.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-lg font-semibold text-gray-900">
                        {position.title}
                      </h3>
                      {position.status === "OPEN" && (
                        <span className="px-2 py-1 bg-orange-100 text-orange-700 text-xs font-medium rounded">
                          <AlertCircle className="w-3 h-3 inline mr-1" />
                          Ledig
                        </span>
                      )}
                      {position.status === "BOOKED" && (
                        <span className="px-2 py-1 bg-green-100 text-green-700 text-xs font-medium rounded">
                          <CheckCircle className="w-3 h-3 inline mr-1" />
                          Booket
                        </span>
                      )}
                      {position.status === "COMPLETED" && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
                          Fullført
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        {formatDate(position.date)}
                      </div>
                      <div className="flex items-center">
                        <Clock className="w-4 h-4 mr-1" />
                        {position.startTime} - {position.endTime}
                      </div>
                      <div className="flex items-center">
                        <BookOpen className="w-4 h-4 mr-1" />
                        {position.subject}
                      </div>
                    </div>
                    {position.bookings.length > 0 && (
                      <div className="mt-2 text-sm text-green-700">
                        Booket av: {position.bookings[0].vikar.user.name}
                      </div>
                    )}
                  </div>
                  <Link
                    href={`/school/positions/${position.id}`}
                    className="ml-4 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition whitespace-nowrap text-sm"
                  >
                    Se detaljer
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
