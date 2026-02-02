import { getServerSession } from "next-auth"
import { authOptions } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ProfileForm } from "@/components/vikar/ProfileForm"
import { QualificationsSection } from "@/components/vikar/QualificationsSection"

export default async function VikarProfilePage() {
  const session = await getServerSession(authOptions)

  if (!session?.user.vikarProfile) {
    return <div>Feil: Vikarprofil ikke funnet</div>
  }

  const vikarProfile = await prisma.vikarProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      user: true,
      qualifications: true,
      documents: true,
      preferredSchools: {
        include: {
          school: true,
        },
      },
    },
  })

  if (!vikarProfile) {
    return <div>Feil: Vikarprofil ikke funnet</div>
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Min profil</h1>
        <p className="text-gray-600 mt-2">
          Administrer din informasjon, kompetanse og preferanser
        </p>
      </div>

      {/* Verification Status */}
      {!vikarProfile.isVerified && (
        <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
          <div className="flex items-start">
            <div className="text-orange-600 text-2xl mr-3">⚠️</div>
            <div>
              <h3 className="font-semibold text-orange-900">
                Profil ikke verifisert
              </h3>
              <p className="text-sm text-orange-800 mt-1">
                Din profil må verifiseres før du kan motta vikartimer. Sørg for å:
              </p>
              <ul className="text-sm text-orange-800 mt-2 list-disc list-inside space-y-1">
                <li>Legge til minst én fagkompetanse</li>
                <li>Laste opp politiattest</li>
                <li>Fylle ut kontaktinformasjon og adresse</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Basic Info */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4">Grunnleggende informasjon</h2>
        <ProfileForm profile={vikarProfile} user={vikarProfile.user} />
      </div>

      {/* Qualifications */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4">Fagkompetanse</h2>
        <QualificationsSection
          vikarId={vikarProfile.id}
          qualifications={vikarProfile.qualifications}
        />
      </div>

      {/* Documents */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4">Dokumenter</h2>
        <div className="space-y-4">
          {vikarProfile.documents.length === 0 ? (
            <p className="text-gray-600">
              Ingen dokumenter lastet opp ennå. Last opp din politiattest for å
              bli verifisert.
            </p>
          ) : (
            <div className="space-y-2">
              {vikarProfile.documents.map((doc) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
                >
                  <div>
                    <div className="font-medium">{doc.type}</div>
                    <div className="text-sm text-gray-600">{doc.fileName}</div>
                  </div>
                  <div className="text-sm">
                    {doc.isVerified ? (
                      <span className="text-green-600">✓ Verifisert</span>
                    ) : (
                      <span className="text-orange-600">⏳ Venter på verifisering</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
          <button className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
            Last opp dokument
          </button>
        </div>
      </div>

      {/* Preferred Schools */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h2 className="text-xl font-semibold mb-4">Foretrukne skoler</h2>
        {vikarProfile.preferredSchools.length === 0 ? (
          <p className="text-gray-600">
            Du har ikke valgt noen foretrukne skoler ennå.
          </p>
        ) : (
          <div className="space-y-2">
            {vikarProfile.preferredSchools.map((ps) => (
              <div
                key={ps.id}
                className="flex items-center justify-between p-3 border border-gray-200 rounded-lg"
              >
                <div>
                  <div className="font-medium">{ps.school.name}</div>
                  <div className="text-sm text-gray-600">
                    {ps.school.address}, {ps.school.city}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
