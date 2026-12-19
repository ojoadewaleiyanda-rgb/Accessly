
'use client';

import { useState } from 'react';
import ComplaintForm from '../components/ComplaintForm';
import AIComplaintAssistant from '../components/AIComplaintAssistant';
import ComplaintReview from '../components/ComplaintReview';
import ComplaintSuccess from '../components/ComplaintSuccess';
import {
  type ComplaintFormData,
  type ComplaintRecord,
  getCategoryMapping
} from '../types/complaint';
import { ComplaintStorageService } from '../lib/storage';

type ReportingMode = 'choose' | 'ai' | 'manual';

export default function ReportComplaintPage() {
  const [mode, setMode] = useState<ReportingMode>('choose');
  const [aiInitialData, setAiInitialData] = useState<ComplaintFormData | null>(null);
  const [formData, setFormData] = useState<ComplaintFormData | null>(null);
  const [referenceNumber, setReferenceNumber] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleFormSubmit = (data: ComplaintFormData) => {
    setFormData(data);
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUseAIReport = (data: ComplaintFormData) => {
    setAiInitialData(data);
    setMode('manual');
    setError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleApprove = async () => {
    if (!formData || saving) return;

    setSaving(true);
    setError('');

    try {
      const suggestedOffice = getCategoryMapping(formData.category);

      const complaintText = [
        'FORMAL PUBLIC COMPLAINT',
        '',
        `Category: ${formData.category}`,
        `Location: ${formData.location.landmark}, ${formData.location.town}, ${formData.location.lga}, ${formData.location.state}`,
        '',
        'Description:',
        formData.description,
        '',
        `Suggested office: ${suggestedOffice}`,
        '',
        'This complaint was prepared with the assistance of Accessly and approved by the resident.'
      ].join('\n');

      const record: ComplaintRecord = {
        id: '',
        referenceNumber: '',
        category: formData.category,
        description: formData.description,
        location: formData.location,
        suggestedOffice,
        approvedComplaintText: complaintText,
        dateCreated: new Date(),
        status: 'Ready for submission',
        evidenceSummary: formData.photo
          ? `Photo selected: ${formData.photo.name}. The image itself is not uploaded or stored in this prototype.`
          : 'No photo evidence attached.'
      };

      const savedComplaint =
        await ComplaintStorageService.saveComplaint(record);

      setReferenceNumber(savedComplaint.referenceNumber);
    } catch (err) {
      console.error('Complaint save failed:', err);

      setError(
        err instanceof Error
          ? err.message
          : 'We could not save your complaint. Please try again.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8 text-slate-900 sm:py-12">
      <div className="mx-auto max-w-4xl">
        <div className="mb-8">
          <p className="mb-2 text-sm font-bold uppercase tracking-wide text-green-800">
            Accessly Complaint Centre
          </p>

          <h1 className="text-3xl font-bold text-slate-950">
            {referenceNumber
              ? 'Complaint Saved'
              : formData
                ? 'Review Your Report'
                : mode === 'ai'
                  ? 'Get Help with AI'
                  : 'Report a Public Issue'}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-slate-700">
            {referenceNumber
              ? 'Your complaint record has been created.'
              : formData
                ? 'Check your details carefully before approving your report.'
                : mode === 'ai'
                  ? 'Have a conversation with Lumi to organise your complaint.'
                  : 'Document a public problem in your community and prepare a complaint for follow-up.'}
          </p>
        </div>

        <div className="rounded-xl border border-slate-300 bg-white p-5 text-slate-900 shadow-sm sm:p-8">
          {referenceNumber ? (
            <ComplaintSuccess referenceNumber={referenceNumber} />
          ) : formData ? (
            <>
              <ComplaintReview
                data={formData}
                onApprove={handleApprove}
                onBack={() => {
                  setFormData(null);
                  setMode('manual');
                }}
              />

              {saving && (
                <p className="mt-4 text-sm font-medium text-slate-700">
                  Saving your complaint...
                </p>
              )}

              {error && (
                <p role="alert" className="mt-4 text-sm font-medium text-red-700">
                  {error}
                </p>
              )}
            </>
          ) : mode === 'ai' ? (
            <AIComplaintAssistant
              onUseReport={handleUseAIReport}
              onBack={() => setMode('choose')}
            />
          ) : mode === 'manual' ? (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => setMode('choose')}
                className="text-sm font-semibold text-slate-700 hover:text-green-800"
              >
                ← Back to reporting options
              </button>

              <ComplaintForm
                key={aiInitialData ? 'ai-prefilled' : 'manual'}
                initialData={aiInitialData || undefined}
                onSubmit={handleFormSubmit}
              />
            </div>
          ) : (
            <div className="space-y-5">
              <h2 className="text-xl font-bold text-slate-950">
                How would you like to report?
              </h2>

              <button
                type="button"
                onClick={() => setMode('ai')}
                className="w-full rounded-xl border-2 border-green-700 bg-white p-5 text-left transition hover:bg-green-50"
              >
                <span className="block text-lg font-bold text-slate-950">
                  Talk to Lumi
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-slate-700">
                  Describe the problem in your own words. Lumi will help organise your complaint and ask for missing details.
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setAiInitialData(null);
                  setMode('manual');
                }}
                className="w-full rounded-xl border border-slate-300 bg-white p-5 text-left transition hover:border-slate-500 hover:bg-slate-50"
              >
                <span className="block text-lg font-bold text-slate-950">
                  Fill Form Manually
                </span>
                <span className="mt-1 block text-sm leading-relaxed text-slate-700">
                  Complete the complaint form yourself, including location and optional photo evidence.
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
