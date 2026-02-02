"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"

interface SetStillingskodeButtonProps {
  vikarId: string
  currentStillingskode: string | null
  vikarName: string | null
}

export function SetStillingskodeButton({
  vikarId,
  currentStillingskode,
  vikarName,
}: SetStillingskodeButtonProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [stillingskode, setStillingskode] = useState(currentStillingskode || "")
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/school/vikar/stillingskode", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vikarId,
          stillingskode: stillingskode.trim() || null,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Feil ved oppdatering")
      }

      setOpen(false)
      router.refresh()
    } catch (error) {
      alert("Noe gikk galt. Prøv igjen.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          {currentStillingskode ? "Endre stillingskode" : "Sett stillingskode"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Sett stillingskode</DialogTitle>
          <DialogDescription>
            Tildel stillingskode til {vikarName}. Stillingskoden bestemmer vikarens lønn
            basert på utdanningsnivå.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="stillingskode">Stillingskode</Label>
              <Input
                id="stillingskode"
                placeholder="F.eks. LK01, LK02, LK03..."
                value={stillingskode}
                onChange={(e) => setStillingskode(e.target.value)}
                className="col-span-3"
              />
              <p className="text-xs text-muted-foreground">
                Vanlige koder: LK01 (ingen pedagogisk utdanning), LK02 (bachelor),
                LK03 (master/lærerutdanning)
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
              disabled={loading}
            >
              Avbryt
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? "Lagrer..." : "Lagre"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
