'use client';

import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import ComplaintTracker from '../components/ComplaintTracker';

function TrackComplaintContent() {
  const searchParams = useSearchParams();
  const initialRef = searchParams.get('ref') || undefined;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-12">
      <div className="mx-auto max-w-3xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-semibold uppercase tracking-wide text-green-700">
            Accessly Complaint Centre
          </p>
          <h1 className="text-3xl font-bold text-navy-900">
            Track Your Complaint
          </h1>
          <p className="mt-3 text-gray-600">
            Enter your complaint reference number to view its saved record and status.
          </p>
        </div>
        <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
          <ComplaintTracker initialReferenceNumber={initialRef} />
        </div>
      </div>
    </main>
  );
}

export default function TrackComplaintPage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-gray-50 p-12 text-center">Loading complaint tracker...</main>}>
      <TrackComplaintContent />
    </Suspense>
  );
}
