"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getSubjectOptions } from "@/lib/utils"
import { X, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

interface Qualification {
  id: string
  subject: string
  level?: string | null
  institution?: string | null
  yearObtained?: number | null
}

interface QualificationsSectionProps {
  vikarId: string
  qualifications: Qualification[]
}

export function QualificationsSection({
  vikarId,
  qualifications,
}: QualificationsSectionProps) {
  const router = useRouter()
  const [isEditing, setIsEditing] = useState(false)
  const [loading, setLoading] = useState(false)
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>(
    qualifications.map((q) => q.subject)
  )

  const subjects = getSubjectOptions()

  const handleToggleSubject = (subject: string) => {
    setSelectedSubjects((prev) =>
      prev.includes(subject)
        ? prev.filter((s) => s !== subject)
        : [...prev, subject]
    )
  }

  const handleSave = async () => {
    setLoading(true)

    try {
      const response = await fetch("/api/vikar/qualifications/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ subjects: selectedSubjects }),
      })

      if (!response.ok) {
        throw new Error("Feil ved lagring av fagkompetanse")
      }

      setIsEditing(false)
      router.refresh()
    } catch (error) {
      alert("Noe gikk galt. Prøv igjen.")
    } finally {
      setLoading(false)
    }
  }

  if (isEditing) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Velg din fagkompetanse</CardTitle>
          <CardDescription>
            Huk av alle fag du har kompetanse til å undervise i
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {subjects.map((subject) => (
              <div key={subject} className="flex items-start space-x-3">
                <Checkbox
                  id={subject}
                  checked={selectedSubjects.includes(subject)}
                  onCheckedChange={() => handleToggleSubject(subject)}
                />
                <Label
                  htmlFor={subject}
                  className="text-sm font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
                >
                  {subject}
                </Label>
              </div>
            ))}
          </div>

          <div className="flex gap-3 pt-4 border-t">
            <Button onClick={handleSave} disabled={loading}>
              {loading ? "Lagrer..." : "Lagre fagkompetanse"}
            </Button>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedSubjects(qualifications.map((q) => q.subject))
                setIsEditing(false)
              }}
            >
              Avbryt
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      {qualifications.length === 0 ? (
        <div className="text-center py-8 border-2 border-dashed rounded-lg">
          <p className="text-muted-foreground mb-4">
            Du har ikke lagt til noen fagkompetanse ennå.
          </p>
          <Button onClick={() => setIsEditing(true)}>
            Legg til fagkompetanse
          </Button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {qualifications.map((qual) => (
              <Badge key={qual.id} variant="secondary" className="text-sm">
                <Check className="w-3 h-3 mr-1" />
                {qual.subject}
              </Badge>
            ))}
          </div>
          <Button variant="outline" onClick={() => setIsEditing(true)}>
            Rediger fagkompetanse
          </Button>
        </>
      )}
    </div>
  )
}
