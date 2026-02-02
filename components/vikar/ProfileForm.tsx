"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

interface ProfileFormProps {
  profile: any
  user: any
}

export function ProfileForm({ profile, user }: ProfileFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    name: user.name || "",
    phone: user.phone || "",
    bio: profile.bio || "",
    address: profile.address || "",
    postalCode: profile.postalCode || "",
    city: profile.city || "",
    maxRadius: profile.maxRadius || 50,
    stillingskode: profile.stillingskode || "",
  })

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch("/api/vikar/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      if (!response.ok) {
        throw new Error("Feil ved oppdatering av profil")
      }

      router.refresh()
      alert("Profil oppdatert!")
    } catch (error) {
      alert("Noe gikk galt. Prøv igjen.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="name">Fullt navn</Label>
          <Input
            id="name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone">Telefonnummer</Label>
          <Input
            id="phone"
            type="tel"
            name="phone"
            value={formData.phone}
            onChange={handleChange}
            placeholder="400 00 000"
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="stillingskode">
          Stillingskode
          <span className="text-sm text-muted-foreground ml-2">
            (settes av skolen basert på din utdanning)
          </span>
        </Label>
        <Input
          id="stillingskode"
          type="text"
          name="stillingskode"
          value={formData.stillingskode || "Ikke tildelt ennå"}
          disabled
          className="bg-muted"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="bio">Om deg</Label>
        <Textarea
          id="bio"
          name="bio"
          value={formData.bio}
          onChange={handleChange}
          rows={3}
          placeholder="Fortell litt om din erfaring og bakgrunn..."
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 space-y-2">
          <Label htmlFor="address">Adresse</Label>
          <Input
            id="address"
            type="text"
            name="address"
            value={formData.address}
            onChange={handleChange}
            placeholder="Gateadresse"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="postalCode">Postnummer</Label>
          <Input
            id="postalCode"
            type="text"
            name="postalCode"
            value={formData.postalCode}
            onChange={handleChange}
            placeholder="0123"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="city">Poststed</Label>
          <Input
            id="city"
            type="text"
            name="city"
            value={formData.city}
            onChange={handleChange}
            placeholder="Oslo"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="maxRadius">Maks reiseavstand (km)</Label>
          <Input
            id="maxRadius"
            type="number"
            name="maxRadius"
            value={formData.maxRadius}
            onChange={handleChange}
            min="1"
            max="500"
          />
        </div>
      </div>

      <div className="pt-4">
        <Button type="submit" disabled={loading}>
          {loading ? "Lagrer..." : "Lagre endringer"}
        </Button>
      </div>
    </form>
  )
}
