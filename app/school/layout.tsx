import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { redirect } from "next/navigation"
import Link from "next/link"
import { Briefcase, Plus, Users, School } from "lucide-react"
import { LogoutButton } from "@/components/LogoutButton"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

export default async function SchoolLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getServerSession(authOptions)

  if (!session) {
    redirect("/login")
  }

  if (session.user.role !== "SCHOOL_ADMIN") {
    redirect("/")
  }

  const initials = session.user.name
    ?.split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "S"

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/10">
      {/* Navigation */}
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-8">
              <Link href="/school/dashboard" className="flex items-center gap-2">
                <School className="h-6 w-6 text-primary" />
                <span className="font-bold text-xl hidden sm:inline-block">Vikartimesystem</span>
              </Link>
              <nav className="hidden md:flex items-center gap-1">
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/school/dashboard" className="gap-2">
                    <Briefcase className="h-4 w-4" />
                    Vikaroppdrag
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/school/positions/new" className="gap-2">
                    <Plus className="h-4 w-4" />
                    Nytt oppdrag
                  </Link>
                </Button>
                <Button variant="ghost" size="sm" asChild>
                  <Link href="/school/vikars" className="gap-2">
                    <Users className="h-4 w-4" />
                    Vikarer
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
