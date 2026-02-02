import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { User, Calendar, Briefcase, GraduationCap } from "lucide-react"
import { LogoutButton } from "@/components/LogoutButton"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export default async function VikarLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/login")
  }

  if (session.user.role !== "VIKAR") {
    redirect("/")
  }

  const initials = session.user.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "V"

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/vikar/dashboard" className="flex items-center gap-2">
                <GraduationCap className="h-6 w-6 text-primary" />
                <span className="font-bold text-xl hidden sm:inline-block">Vikartimesystem</span>
              </Link>
              <nav className="hidden md:flex items-center gap-1">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/vikar/dashboard" className="gap-2">
                    <Briefcase className="h-4 w-4" />
                    Ledige timer
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/vikar/calendar" className="gap-2">
                    <Calendar className="h-4 w-4" />
                    Min kalender
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/vikar/profile" className="gap-2">
                    <User className="h-4 w-4" />
                    Profil
                  </Link>
                </Button>
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <div className="hidden sm:flex items-center gap-3">
                <Avatar className="h-8 w-8">
                  <AvatarFallback className="text-xs">{initials}</AvatarFallback>
                </Avatar>
                <span className="text-sm font-medium">{session.user.name}</span>
              </div>
              <Separator orientation="vertical" className="h-6" />
              <LogoutButton />
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="container mx-auto px-4 py-8">{children}</main>
    </div>
  )
}
