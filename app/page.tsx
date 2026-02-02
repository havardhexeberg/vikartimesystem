import Link from "next/link"
import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { GraduationCap, School, Zap, Users, Calendar, TrendingUp, ArrowRight } from "lucide-react"

export default async function Home() {
  const session = await getServerSession(authOptions)

  if (session) {
    // Redirect based on role
    if (session.user.role === "VIKAR") {
      redirect("/vikar/dashboard")
    } else if (session.user.role === "SCHOOL_ADMIN") {
      redirect("/school/dashboard")
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20">
      {/* Header */}
      <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold">Vikartimesystem</span>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="ghost" asChild>
                <Link href="/login">Logg inn</Link>
              </Button>
              <Button asChild>
                <Link href="/register">Registrer deg</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="container mx-auto px-4">
        {/* Hero Section */}
        <section className="py-20 lg:py-32">
          <div className="text-center max-w-4xl mx-auto space-y-8">
            <div className="space-y-4">
              <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
                Finn faglærte vikarer{" "}
                <span className="text-primary">raskt og enkelt</span>
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                En digital plattform som kobler grunnskoler med kvalifiserte vikarer.
                Effektiv matching, enkel booking, og førstemann til mølla-prinsipp.
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" className="text-lg h-14 px-8" asChild>
                <Link href="/register?type=vikar">
                  <GraduationCap className="mr-2 h-5 w-5" />
                  Jeg er vikar
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="text-lg h-14 px-8" asChild>
                <Link href="/register?type=school">
                  <School className="mr-2 h-5 w-5" />
                  Jeg representerer en skole
                </Link>
              </Button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="py-16 lg:py-24">
          <div className="grid md:grid-cols-3 gap-6 lg:gap-8 max-w-6xl mx-auto">
            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardContent className="pt-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <GraduationCap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">For Vikarer</h3>
                <p className="text-muted-foreground">
                  Lag din profil, velg dine fag, sett tilgjengelighet og motta varsler om
                  relevante vikartimer i ditt område.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardContent className="pt-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <School className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">For Skoler</h3>
                <p className="text-muted-foreground">
                  Legg ut vikartimer med fagkrav, se kvalifiserte kandidater, og få
                  umiddelbar booking fra førstemann til mølla.
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 hover:border-primary/50 transition-colors">
              <CardContent className="pt-6 space-y-4">
                <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                  <Zap className="h-6 w-6 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Smart Matching</h3>
                <p className="text-muted-foreground">
                  Vår algoritme matcher fagkompetanse, geografisk nærhet og
                  tilgjengelighet automatisk.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Stats Section */}
        <section className="py-16 lg:py-24">
          <Card className="border-2">
            <CardContent className="pt-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
                <div className="space-y-2">
                  <Users className="h-8 w-8 text-primary mx-auto" />
                  <div className="text-3xl font-bold">Kvalifiserte vikarer</div>
                  <p className="text-sm text-muted-foreground">Med dokumentert fagkompetanse</p>
                </div>
                <div className="space-y-2">
                  <Calendar className="h-8 w-8 text-primary mx-auto" />
                  <div className="text-3xl font-bold">Rask booking</div>
                  <p className="text-sm text-muted-foreground">Førstemann til mølla-prinsipp</p>
                </div>
                <div className="space-y-2">
                  <TrendingUp className="h-8 w-8 text-primary mx-auto" />
                  <div className="text-3xl font-bold">Effektiv matching</div>
                  <p className="text-sm text-muted-foreground">Basert på fag og geografi</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* CTA Section */}
        <section className="py-16 lg:py-24">
          <Card className="border-2 bg-primary text-primary-foreground">
            <CardContent className="pt-12 pb-12 text-center space-y-6">
              <h2 className="text-3xl md:text-4xl font-bold">
                Klar til å komme i gang?
              </h2>
              <p className="text-xl opacity-90 max-w-2xl mx-auto">
                Registrer deg i dag og bli en del av fremtidens vikarløsning
              </p>
              <Button size="lg" variant="secondary" className="text-lg h-14 px-8" asChild>
                <Link href="/register">
                  Registrer deg nå
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </div>

      {/* Footer */}
      <footer className="border-t mt-16 py-8 bg-background">
        <div className="container mx-auto px-4 text-center text-sm text-muted-foreground">
          <p>&copy; 2024 Vikartimesystem. Alle rettigheter reservert.</p>
        </div>
      </footer>
    </main>
  )
}
