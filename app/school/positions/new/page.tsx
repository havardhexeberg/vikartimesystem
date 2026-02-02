import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { CreatePositionForm } from "@/components/school/CreatePositionForm"

export default async function NewPositionPage() {
  const session = await getServerSession(authOptions)

  if (!session?.user.schoolAdmins || session.user.schoolAdmins.length === 0) {
    return <div>Feil: Ingen skole tilknyttet denne brukeren</div>
  }

  const schoolAdmin = session.user.schoolAdmins[0]
  const school = schoolAdmin.school

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">
          Opprett nytt vikaroppdrag
        </h1>
        <p className="text-gray-600 mt-2">
          Fyll ut informasjonen nedenfor for å opprette et nytt vikaroppdrag
        </p>
      </div>

      <div className="bg-white rounded-lg shadow-sm p-6">
        <CreatePositionForm schoolId={school.id} />
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-900 mb-2">Tips for å tiltrekke kvalifiserte vikarer</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>• Vær spesifikk med fagkompetansekrav</li>
          <li>• Gi tydelig beskrivelse av oppgavene</li>
          <li>• Angi om det er spesielle behov eller tilrettelegging</li>
          <li>• Oppgi kontaktinformasjon for spørsmål</li>
        </ul>
      </div>
    </div>
  )
}
