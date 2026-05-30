import Link from 'next/link'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'

async function getStats() {
  const [totalPersons, livingPersons, deceasedPersons] = await Promise.all([
    prisma.person.count(),
    prisma.person.count({ where: { isDeceased: false } }),
    prisma.person.count({ where: { isDeceased: true } }),
  ])
  return { totalPersons, livingPersons, deceasedPersons }
}

export default async function HomePage() {
  const { totalPersons, livingPersons, deceasedPersons } = await getStats()

  return (
    <div className="flex-1">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-900 via-blue-800 to-blue-700 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="mb-4 text-yellow-400 text-sm font-semibold tracking-widest uppercase">
            Urualla-Mbiagu, Imo State, Nigeria
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-4">
            UMU-ANYIKA
            <span className="text-yellow-400"> Family</span>
          </h1>
          <p className="text-blue-100 text-lg md:text-xl max-w-2xl mx-auto mb-6">
            Tracing our roots from Anyika through generations —
            preserving our heritage, connecting our family.
          </p>
          <p className="text-blue-200 italic text-base mb-8">
            &ldquo;ANYIKA-together 2023 Edition&rdquo;
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/tree"
              className="bg-yellow-400 hover:bg-yellow-300 text-blue-900 font-bold px-8 py-3 rounded-full transition-colors text-lg shadow-lg"
            >
              Explore the Family Tree
            </Link>
            <Link
              href="/auth/register"
              className="border-2 border-white hover:bg-white/10 text-white font-semibold px-8 py-3 rounded-full transition-colors text-lg"
            >
              Join as a Member
            </Link>
            <a
              href="/api/export/booklet"
              className="border-2 border-yellow-400 hover:bg-yellow-400/10 text-yellow-300 font-semibold px-8 py-3 rounded-full transition-colors text-lg flex items-center gap-2 justify-center"
            >
              <span>⬇</span> Download Booklet PDF
            </a>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-200 py-10">
        <div className="max-w-4xl mx-auto px-4">
          <div className="grid grid-cols-3 gap-6 text-center">
            <div>
              <p className="text-4xl font-bold text-blue-700">{totalPersons}</p>
              <p className="text-gray-600 text-sm mt-1">Family Members</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-green-600">{livingPersons}</p>
              <p className="text-gray-600 text-sm mt-1">Living</p>
            </div>
            <div>
              <p className="text-4xl font-bold text-gray-500">{deceasedPersons}</p>
              <p className="text-gray-600 text-sm mt-1">In Memory</p>
            </div>
          </div>
        </div>
      </section>

      {/* Lineage branches */}
      <section className="py-14 px-4">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">The Three Branches</h2>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl border border-blue-100 shadow p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <span className="text-blue-700 font-bold">FA</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Madueke / Ezeonyeasi</h3>
              <p className="text-gray-600 text-sm">
                The largest branch, tracing through Madueke (also known as Ezeonyeasi,
                Ezeofo, Otuihegadi). Deep genealogy spanning many generations.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-yellow-100 shadow p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center mb-3">
                <span className="text-yellow-700 font-bold">FB</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Chiegesiokwu</h3>
              <p className="text-gray-600 text-sm">
                Traced through four daughters of Chiegesiokwu.
                A branch preserved through female lineage.
              </p>
            </div>

            <div className="bg-white rounded-xl border border-green-100 shadow p-6 hover:shadow-md transition-shadow">
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center mb-3">
                <span className="text-green-700 font-bold">FC</span>
              </div>
              <h3 className="font-bold text-gray-900 mb-2">Mbalisi</h3>
              <p className="text-gray-600 text-sm">
                The Mbalisi line, through Christopher and Silas —
                continuing Anyika&apos;s legacy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Ancestors */}
      <section className="bg-blue-900 text-white py-12 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <h2 className="text-xl font-bold mb-4 text-yellow-400">Our Ancestral Line</h2>
          <div className="flex flex-wrap justify-center gap-2 text-sm text-blue-200">
            {[
              'Urualla-Mbiagu',
              'Ezemeazu',
              'Amaokwu',
              'Umuezenneji',
              'Umuezemenaha',
              'ANYIKA',
            ].map((ancestor, i, arr) => (
              <span key={ancestor} className="flex items-center gap-2">
                <span className={i === arr.length - 1 ? 'text-yellow-300 font-bold text-base' : ''}>
                  {ancestor}
                </span>
                {i < arr.length - 1 && <span className="text-blue-500">&rarr;</span>}
              </span>
            ))}
          </div>
          <p className="text-blue-300 text-sm mt-4">
            From Anyika came three sons: Madueke, Chiegesiokwu, and Mbalisi
          </p>
        </div>
      </section>

      {/* CTA */}
      <section className="py-12 px-4 text-center">
        <div className="max-w-xl mx-auto">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">Are you a family member?</h2>
          <p className="text-gray-600 mb-6">
            Register your account to update your profile, add photos, and connect with relatives.
            Accounts are verified by a family admin before access is granted.
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/auth/register"
              className="bg-blue-700 hover:bg-blue-800 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              Register
            </Link>
            <Link
              href="/auth/login"
              className="border border-gray-300 hover:border-gray-400 text-gray-700 font-semibold px-6 py-2.5 rounded-lg transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
