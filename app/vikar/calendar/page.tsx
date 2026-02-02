import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { CalendarComponent } from "@/components/vikar/CalendarComponent"

export default async function VikarCalendarPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user.vikarProfile) {
    return <div>Feil: Vikarprofil ikke funnet</div>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Min kalender</h1>
        <p className="text-gray-600 mt-2">
          Sett din tilgjengelighet og se kommende oppdrag
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <CalendarComponent />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Tips</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Marker dager du IKKE er tilgjengelig (som standard er alle dager tilgjengelige)</li>
          <li>• Oppdater kalenderen regelmessig for å motta relevante vikartimer</li>
          <li>• Røde dager = ikke tilgjengelig, Grønne dager = tilgjengelig</li>
        </ul>
      </div>
    </div>
  )
}
