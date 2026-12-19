
import Link from 'next/link';
import { complaintRouting, governmentRecipients } from '../lib/government-directory';

export default function GovernmentDirectoryPage() {
  const verifiedCount = governmentRecipients.filter(
    (recipient) => recipient.verificationStatus === 'Verified' && recipient.active
  ).length;

  return (
    <main className="flex-1 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link href="/" className="text-sm text-blue-700 hover:underline">
          ← Back to Accessly
        </Link>

        <div className="mt-6 mb-8">
          <p className="text-sm font-semibold uppercase tracking-wider text-blue-700">
            Accessly Administration
          </p>
          <h1 className="mt-2 text-3xl font-bold text-slate-900">
            Government Directory
          </h1>
          <p className="mt-3 max-w-2xl text-slate-600">
            Manage the government offices, agencies and public officials
            responsible for receiving and acting on residents&apos; reports.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3 mb-8">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Registered recipients</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {governmentRecipients.length}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Verified active contacts</p>
            <p className="mt-2 text-3xl font-bold text-green-700">
              {verifiedCount}
            </p>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Complaint categories</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">
              {complaintRouting.length}
            </p>
          </div>
        </div>

        <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="font-semibold text-slate-900">Complaint routing</h2>
            <p className="mt-1 text-sm text-slate-500">
              Each category needs a verified operational recipient and, where appropriate,
              a commissioner or other oversight recipient.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {complaintRouting.map((route) => (
              <div key={route.category} className="px-5 py-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900">{route.category}</h3>
                    <p className="mt-1 text-sm text-slate-500">{route.notes}</p>
                    <p className="mt-2 text-xs text-slate-500">
                      {route.primaryRecipients.length} primary recipient(s) ·{' '}
                      {route.copiedRecipients.length} copied recipient(s)
                    </p>
                  </div>
                  <span className="inline-flex w-fit rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800">
                    Awaiting verification
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50 p-5">
          <h2 className="font-semibold text-blue-950">Directory management</h2>
          <p className="mt-2 text-sm text-blue-900">
            Recipient management and complaint submission will be enabled after
            secure administrator access and persistent database storage are configured.
            No government contacts or routing assignments are currently activated.
          </p>
        </div>
      </div>
    </main>
  );
}
