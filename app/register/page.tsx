"use client"

import { useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { GraduationCap, School, AlertCircle } from "lucide-react"

export default function RegisterPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const typeParam = searchParams.get("type")

  const [userType, setUserType] = useState<"vikar" | "school">(
    typeParam === "school" ? "school" : "vikar"
  )
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    name: "",
    phone: "",
    // School specific
    schoolName: "",
    schoolAddress: "",
    schoolPostalCode: "",
    schoolCity: "",
  })
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")

    if (formData.password !== formData.confirmPassword) {
      setError("Passordene stemmer ikke overens")
      return
    }

    if (formData.password.length < 8) {
      setError("Passordet må være minst 8 tegn")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/users/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...formData,
          userType,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Noe gikk galt")
      }

      // Redirect to login
      router.push("/login?registered=true")
    } catch (error: any) {
      setError(error.message || "Noe gikk galt. Prøv igjen.")
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-secondary/20 py-12 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-8 w-8 text-primary" />
            <span className="text-2xl font-bold">Vikartimesystem</span>
          </div>
        </div>

        <Card className="border-2">
          <CardHeader className="space-y-1">
            <CardTitle className="text-2xl text-center">Opprett en konto</CardTitle>
            <CardDescription className="text-center">
              Velg kontotype og fyll ut informasjonen
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* User type toggle */}
            <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
              <Button
                type="button"
                variant={userType === "vikar" ? "default" : "ghost"}
                onClick={() => setUserType("vikar")}
                className="gap-2"
              >
                <GraduationCap className="h-4 w-4" />
                Vikar
              </Button>
              <Button
                type="button"
                variant={userType === "school" ? "default" : "ghost"}
                onClick={() => setUserType("school")}
                className="gap-2"
              >
                <School className="h-4 w-4" />
                Skole
              </Button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              <div className="space-y-2">
                <Label htmlFor="name">Fullt navn</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  required
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Ola Nordmann"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">E-postadresse</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="din@epost.no"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Telefonnummer</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="400 00 000"
                />
              </div>

              {userType === "school" && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="schoolName">Skolenavn</Label>
                    <Input
                      id="schoolName"
                      name="schoolName"
                      type="text"
                      required
                      value={formData.schoolName}
                      onChange={handleChange}
                      placeholder="Oslo ungdomsskole"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="schoolAddress">Adresse</Label>
                    <Input
                      id="schoolAddress"
                      name="schoolAddress"
                      type="text"
                      required
                      value={formData.schoolAddress}
                      onChange={handleChange}
                      placeholder="Skoleveien 1"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="schoolPostalCode">Postnummer</Label>
                      <Input
                        id="schoolPostalCode"
                        name="schoolPostalCode"
                        type="text"
                        required
                        value={formData.schoolPostalCode}
                        onChange={handleChange}
                        placeholder="0123"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="schoolCity">Poststed</Label>
                      <Input
                        id="schoolCity"
                        name="schoolCity"
                        type="text"
                        required
                        value={formData.schoolCity}
                        onChange={handleChange}
                        placeholder="Oslo"
                      />
                    </div>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="password">Passord</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="••••••••"
                />
                <p className="text-xs text-muted-foreground">Minst 8 tegn</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Bekreft passord</Label>
                <Input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  autoComplete="new-password"
                  required
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="••••••••"
                />
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? "Oppretter konto..." : "Opprett konto"}
              </Button>
            </form>
          </CardContent>
          <CardFooter className="flex flex-col space-y-4">
            <div className="text-sm text-center text-muted-foreground">
              Har du allerede en konto?{" "}
              <Link href="/login" className="font-medium text-primary hover:underline">
                Logg inn her
              </Link>
            </div>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
