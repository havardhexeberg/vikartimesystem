import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { formatDate } from "@/lib/utils"
import { Calendar, MapPin, Clock, BookOpen, ArrowRight, AlertCircle } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"

export default async function VikarDashboard() {
  const session = await getServerSession(authOptions)

  if (!session?.user.vikarProfile) {
    return <div>Feil: Vikarprofil ikke funnet</div>
  }

  // Get vikar profile with qualifications
  const vikarProfile = await prisma.vikarProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      qualifications: true,
      bookings: {
        include: {
          position: {
            include: {
              school: true,
            },
          },
        },
        orderBy: {
          bookedAt: "desc",
        },
        take: 5,
      },
    },
  })

  if (!vikarProfile) {
    return <div>Feil: Vikarprofil ikke funnet</div>
  }

  // Get available positions that match vikar's qualifications
  const vikarSubjects = vikarProfile.qualifications.map((q) => q.subject)

  const availablePositions = await prisma.position.findMany({
    where: {
      status: "OPEN",
      date: {
        gte: new Date(),
      },
      ...(vikarSubjects.length > 0
        ? {
            subject: {
              in: vikarSubjects,
            },
          }
        : {}),
    },
    include: {
      school: true,
    },
    orderBy: {
      date: "asc",
    },
    take: 10,
  })

  const upcomingBookings = vikarProfile.bookings.filter(
    (b) => b.position.date >= new Date() && b.status === "CONFIRMED"
  )

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">
          Hei, {session.user.name}!
        </h1>
        <p className="text-muted-foreground">
          {vikarProfile.isVerified
            ? "Velkommen tilbake til ditt dashboard"
            : "Fullfør profilen din for å komme i gang"}
        </p>
      </div>

      {/* Verification Alert */}
      {!vikarProfile.isVerified && (
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertTitle>Din profil er ikke verifisert</AlertTitle>
          <AlertDescription className="space-y-2">
            <p>
              Din profil må verifiseres før du kan motta vikartimer. Sørg for å:
            </p>
            <ul className="list-disc list-inside space-y-1 text-sm">
              <li>Legge til minst én fagkompetanse</li>
              <li>Laste opp politiattest</li>
              <li>Fylle ut kontaktinformasjon og adresse</li>
            </ul>
            <Button asChild size="sm" className="mt-2">
              <Link href="/vikar/profile">Gå til profil</Link>
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Totale oppdrag</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vikarProfile.totalBookings}</div>
            <p className="text-xs text-muted-foreground">Fullførte vikartimer</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Kommende timer</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{upcomingBookings.length}</div>
            <p className="text-xs text-muted-foreground">Bookede oppdrag</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Din rating</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{vikarProfile.rating?.toFixed(1) || "N/A"}</div>
            <p className="text-xs text-muted-foreground">Gjennomsnittsvurdering</p>
          </CardContent>
        </Card>
      </div>

      {/* Upcoming Bookings */}
      {upcomingBookings.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Dine kommende timer</CardTitle>
            <CardDescription>Oppdrag du har booket</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {upcomingBookings.map((booking) => (
              <div
                key={booking.id}
                className="flex items-center justify-between p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
              >
                <div className="space-y-1">
                  <p className="font-semibold">{booking.position.title}</p>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {booking.position.school.name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      {formatDate(booking.position.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {booking.position.startTime} - {booking.position.endTime}
                    </span>
                  </div>
                </div>
                <Badge variant="secondary">Booket</Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Available Positions */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>Ledige vikartimer</CardTitle>
            <CardDescription>Oppdrag som matcher din kompetanse</CardDescription>
          </div>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/vikar/positions">
              Se alle
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {availablePositions.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">
                {vikarSubjects.length === 0
                  ? "Legg til fagkompetanse i profilen din for å se relevante vikartimer"
                  : "Ingen ledige vikartimer matcher din kompetanse akkurat nå"}
              </p>
              {vikarSubjects.length === 0 && (
                <Button asChild>
                  <Link href="/vikar/profile">Oppdater profil</Link>
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {availablePositions.map((position) => (
                <div
                  key={position.id}
                  className="flex items-start justify-between p-4 rounded-lg border hover:border-primary/50 transition-colors"
                >
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold">{position.title}</h3>
                      <Badge variant="outline">{position.subject}</Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {position.school.name}
                      </span>
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(position.date)}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        {position.startTime} - {position.endTime}
                      </span>
                    </div>
                    {position.description && (
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {position.description}
                      </p>
                    )}
                  </div>
                  <Button asChild className="ml-4">
                    <Link href={`/vikar/positions/${position.id}`}>Se detaljer</Link>
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
