import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { formatDate } from "@/lib/utils"
import { Calendar, MapPin, Clock, BookOpen, Search } from "lucide-react"

export default async function VikarPositionsPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user.vikarProfile) {
    return <div>Feil: Vikarprofil ikke funnet</div>
  }

  const vikarProfile = await prisma.vikarProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      qualifications: true,
    },
  })

  if (!vikarProfile) {
    return <div>Feil: Vikarprofil ikke funnet</div>
  }

  const vikarSubjects = vikarProfile.qualifications.map((q) => q.subject)

  // Get all available positions
  const allPositions = await prisma.position.findMany({
    where: {
      status: "OPEN",
      date: {
        gte: new Date(),
      },
    },
    include: {
      school: true,
    },
    orderBy: {
      date: "asc",
    },
  })

  // Separate matching and other positions
  const matchingPositions = allPositions.filter((p) =>
    vikarSubjects.includes(p.subject)
  )
  const otherPositions = allPositions.filter(
    (p) => !vikarSubjects.includes(p.subject)
  )

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Ledige vikartimer</h1>
        <p className="text-gray-600 mt-2">
          Se alle tilgjengelige vikaroppdrag og søk på de som passer deg
        </p>
      </div>

      {/* Matching Positions */}
      {matchingPositions.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center mb-4">
            <h2 className="text-xl font-semibold">
              Anbefalt for deg ({matchingPositions.length})
            </h2>
            <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 text-xs font-medium rounded">
              Matcher din kompetanse
            </span>
          </div>

          <div className="space-y-4">
            {matchingPositions.map((position) => (
              <div
                key={position.id}
                className="border-2 border-blue-200 bg-blue-50 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {position.title}
                    </h3>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        {position.school.name}
                      </div>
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
                    {position.description && (
                      <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                        {position.description}
                      </p>
                    )}
                    {position.totalPay && (
                      <p className="mt-2 text-sm font-medium text-green-700">
                        Lønn: {position.totalPay} NOK
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/vikar/positions/${position.id}`}
                    className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition whitespace-nowrap"
                  >
                    Se og book
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Other Positions */}
      {otherPositions.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h2 className="text-xl font-semibold mb-4">
            Andre ledige oppdrag ({otherPositions.length})
          </h2>

          <div className="space-y-4">
            {otherPositions.map((position) => (
              <div
                key={position.id}
                className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900">
                      {position.title}
                    </h3>
                    <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 mr-1" />
                        {position.school.name}
                      </div>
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
                    {position.description && (
                      <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                        {position.description}
                      </p>
                    )}
                    {position.totalPay && (
                      <p className="mt-2 text-sm font-medium text-green-700">
                        Lønn: {position.totalPay} NOK
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/vikar/positions/${position.id}`}
                    className="ml-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition whitespace-nowrap"
                  >
                    Se detaljer
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {allPositions.length === 0 && (
        <div className="bg-white rounded-lg shadow-sm p-12 text-center">
          <Search className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Ingen ledige vikartimer akkurat nå
          </h3>
          <p className="text-gray-600">
            Kom tilbake senere for å se nye oppdrag
          </p>
        </div>
      )}
    </div>
  )
}
