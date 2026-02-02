"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { getSubjectOptions, getGradeLevels } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Plus, X } from "lucide-react"

interface CreatePositionFormProps {
  schoolId: string
}

interface Period {
  id: string
  subject: string
  startTime: string
  endTime: string
  title: string
}

export function CreatePositionForm({ schoolId }: CreatePositionFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [periods, setPeriods] = useState<Period[]>([
    {
      id: "1",
      subject: "",
      startTime: "08:00",
      endTime: "09:00",
      title: "1. time",
    },
  ])
  const [commonData, setCommonData] = useState({
    description: "",
    grade: "",
    date: "",
    requirements: "",
  })

  const subjects = getSubjectOptions()
  const grades = getGradeLevels()

  const addPeriod = () => {
    const lastPeriod = periods[periods.length - 1]
    const newStartTime = lastPeriod.endTime
    const [hours, minutes] = newStartTime.split(":").map(Number)
    const newEndHours = hours + 1
    const newEndTime = `${newEndHours.toString().padStart(2, "0")}:${minutes
      .toString()
      .padStart(2, "0")}`

    setPeriods([
      ...periods,
      {
        id: Date.now().toString(),
        subject: "",
        startTime: newStartTime,
        endTime: newEndTime,
        title: `${periods.length + 1}. time`,
      },
    ])
  }

  const removePeriod = (id: string) => {
    if (periods.length === 1) return
    setPeriods(periods.filter((p) => p.id !== id))
  }

  const updatePeriod = (id: string, field: keyof Period, value: string) => {
    setPeriods(
      periods.map((p) => (p.id === id ? { ...p, [field]: value } : p))
    )
  }

  const handleCommonDataChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setCommonData({
      ...commonData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate that all periods have subjects
    if (periods.some((p) => !p.subject)) {
      alert("Vennligst velg fag for alle timer")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("/api/school/positions/bulk", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          schoolId,
          periods: periods.map((p) => ({
            title: `${p.title} - ${p.subject}`,
            subject: p.subject,
            startTime: p.startTime,
            endTime: p.endTime,
          })),
          commonData: {
            ...commonData,
          },
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Feil ved opprettelse av oppdrag")
      }

      router.push("/school/dashboard")
      router.refresh()
    } catch (error: any) {
      alert(error.message || "Noe gikk galt. Prøv igjen.")
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Common fields */}
      <Card>
        <CardHeader>
          <CardTitle>Felles informasjon</CardTitle>
          <CardDescription>
            Informasjon som gjelder for alle timene
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="date">
                Dato <span className="text-destructive">*</span>
              </Label>
              <Input
                id="date"
                type="date"
                name="date"
                value={commonData.date}
                onChange={handleCommonDataChange}
                required
                min={new Date().toISOString().split("T")[0]}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="grade">Klassetrinn</Label>
              <Select
                value={commonData.grade}
                onValueChange={(value) =>
                  setCommonData({ ...commonData, grade: value })
                }
              >
                <SelectTrigger id="grade">
                  <SelectValue placeholder="Velg klassetrinn" />
                </SelectTrigger>
                <SelectContent>
                  {grades.map((grade) => (
                    <SelectItem key={grade} value={grade}>
                      {grade}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Beskrivelse</Label>
            <Textarea
              id="description"
              name="description"
              value={commonData.description}
              onChange={handleCommonDataChange}
              rows={3}
              placeholder="Beskriv oppgavene, klasserom, spesielle behov, etc."
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="requirements">Spesielle krav</Label>
            <Textarea
              id="requirements"
              name="requirements"
              value={commonData.requirements}
              onChange={handleCommonDataChange}
              rows={2}
              placeholder="F.eks. Erfaring med elever med spesielle behov"
            />
          </div>

        </CardContent>
      </Card>

      {/* Periods */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>Undervisningstimer</CardTitle>
              <CardDescription>
                Legg til alle timene du trenger vikar for denne dagen
              </CardDescription>
            </div>
            <Badge variant="secondary">{periods.length} timer</Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {periods.map((period, index) => (
            <div
              key={period.id}
              className="flex gap-4 items-end p-4 border rounded-lg bg-muted/50"
            >
              <div className="space-y-2 flex-1">
                <Label>
                  {period.title} <span className="text-destructive">*</span>
                </Label>
                <Select
                  value={period.subject}
                  onValueChange={(value) =>
                    updatePeriod(period.id, "subject", value)
                  }
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Velg fag" />
                  </SelectTrigger>
                  <SelectContent>
                    {subjects.map((subject) => (
                      <SelectItem key={subject} value={subject}>
                        {subject}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Fra</Label>
                <Input
                  type="time"
                  value={period.startTime}
                  onChange={(e) =>
                    updatePeriod(period.id, "startTime", e.target.value)
                  }
                  required
                />
              </div>

              <div className="space-y-2">
                <Label>Til</Label>
                <Input
                  type="time"
                  value={period.endTime}
                  onChange={(e) =>
                    updatePeriod(period.id, "endTime", e.target.value)
                  }
                  required
                />
              </div>

              {periods.length > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removePeriod(period.id)}
                  className="flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
          ))}

          <Button
            type="button"
            variant="outline"
            onClick={addPeriod}
            className="w-full"
          >
            <Plus className="h-4 w-4 mr-2" />
            Legg til neste time
          </Button>
        </CardContent>
      </Card>

      <div className="flex gap-4">
        <Button type="submit" disabled={loading} size="lg">
          {loading
            ? "Oppretter..."
            : `Opprett ${periods.length} vikaroppdrag`}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => router.back()}
        >
          Avbryt
        </Button>
      </div>
    </form>
  )
}
