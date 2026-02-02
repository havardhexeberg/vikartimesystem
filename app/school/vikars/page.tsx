import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SetStillingskodeButton } from "@/components/school/SetStillingskodeButton"

export default async function VikarsPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user.schoolAdmins || session.user.schoolAdmins.length === 0) {
    return <div>Feil: Ingen skole tilknyttet denne brukeren</div>
  }

  const schoolAdmin = session.user.schoolAdmins[0]
  const schoolId = schoolAdmin.school.id

  // Get all vikars who have booked positions at this school
  const bookings = await prisma.booking.findMany({
    where: {
      position: {
        schoolId: schoolId,
      },
    },
    include: {
      vikar: {
        include: {
          user: true,
          qualifications: true,
        },
      },
      position: true,
    },
    distinct: ["vikarId"],
  })

  const uniqueVikars = bookings.map((b) => b.vikar)

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Vikarer</h1>
        <p className="text-muted-foreground mt-2">
          Oversikt over vikarer som har jobbet ved din skole
        </p>
      </div>

      {uniqueVikars.length === 0 ? (
        <Card>
          <CardContent className="pt-12 pb-12 text-center">
            <h3 className="text-lg font-semibold mb-2">
              Ingen vikarer ennå
            </h3>
            <p className="text-muted-foreground">
              Vikarer som booker oppdrag ved din skole vil vises her
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {uniqueVikars.map((vikar) => (
            <Card key={vikar.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{vikar.user.name}</CardTitle>
                    <CardDescription>
                      {vikar.user.email}
                      {vikar.user.phone && ` • ${vikar.user.phone}`}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    {vikar.stillingskode ? (
                      <Badge variant="secondary" className="text-sm">
                        {vikar.stillingskode}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-sm">
                        Ingen stillingskode
                      </Badge>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-medium text-muted-foreground mb-2">
                    Fagkompetanse:
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {vikar.qualifications.map((qual) => (
                      <Badge key={qual.id} variant="secondary">
                        {qual.subject}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground">
                  <span>
                    <span className="font-medium text-foreground">
                      {vikar.totalBookings}
                    </span>{" "}
                    oppdrag fullført
                  </span>
                  {vikar.rating && vikar.rating > 0 && (
                    <span>
                      <span className="font-medium text-foreground">
                        {vikar.rating.toFixed(1)}
                      </span>{" "}
                      / 5.0 rating
                    </span>
                  )}
                </div>

                <div className="pt-4 border-t">
                  <SetStillingskodeButton
                    vikarId={vikar.id}
                    currentStillingskode={vikar.stillingskode}
                    vikarName={vikar.user.name}
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
