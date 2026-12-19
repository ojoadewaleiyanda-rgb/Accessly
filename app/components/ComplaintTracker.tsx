
'use client';

import { useState, useEffect, type FormEvent } from 'react';
import { ComplaintStorageService } from '../lib/storage';
import { ComplaintRecord } from '../types/complaint';

interface ComplaintTrackerProps {
  initialReferenceNumber?: string;
}

export default function ComplaintTracker({ initialReferenceNumber }: ComplaintTrackerProps) {
  const [referenceNumber, setReferenceNumber] = useState(initialReferenceNumber || '');
  const [complaint, setComplaint] = useState<ComplaintRecord | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [followUpMessage, setFollowUpMessage] = useState('');
  const [copied, setCopied] = useState(false);

  const searchComplaint = async (reference: string) => {
    if (!reference.trim()) {
      setError('Please enter a reference number');
      return;
    }

    setIsLoading(true);
    setError(null);
    setNotFound(false);
    setComplaint(null);
    setFollowUpMessage('');

    try {
      const foundComplaint = await ComplaintStorageService.getComplaint(reference.trim());

      if (foundComplaint) {
        setComplaint(foundComplaint);
      } else {
        setNotFound(true);
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Failed to retrieve complaint. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleSearch = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await searchComplaint(referenceNumber);
  };

  useEffect(() => {
    const reference = initialReferenceNumber?.trim();

    if (!reference) return;

    let cancelled = false;

    ComplaintStorageService.getComplaint(reference)
      .then((foundComplaint) => {
        if (cancelled) return;

        if (foundComplaint) {
          setComplaint(foundComplaint);
          setNotFound(false);
        } else {
          setComplaint(null);
          setNotFound(true);
        }
      })
      .catch((err) => {
        if (cancelled) return;

        setError(
          err instanceof Error
            ? err.message
            : 'Failed to retrieve complaint. Please try again.'
        );
      });

    return () => {
      cancelled = true;
    };
  }, [initialReferenceNumber]);

  const handlePrepareFollowUp = () => {
    if (!complaint) return;

    const message = [
      'FOLLOW-UP ON PUBLIC COMPLAINT',
      '',
      'Dear Sir/Madam,',
      '',
      'I am writing to follow up on a public complaint I prepared concerning an infrastructure or environmental issue in my community.',
      '',
      `Reference Number: ${complaint.referenceNumber}`,
      `Issue: ${complaint.category}`,
      `Location: ${complaint.location.landmark}, ${complaint.location.town}, ${complaint.location.lga}, ${complaint.location.state}`,
      `Date recorded: ${new Date(complaint.dateCreated).toLocaleDateString()}`,
      '',
      'Complaint details:',
      complaint.description,
      '',
      'I would appreciate confirmation of the appropriate office responsible for this issue and guidance on the next steps for its attention.',
      '',
      'Thank you for your time and consideration.'
    ].join('\n');

    setFollowUpMessage(message);
    setCopied(false);
  };

  const handleCopyFollowUp = async () => {
    try {
      await navigator.clipboard.writeText(followUpMessage);
      setCopied(true);
    } catch {
      setCopied(false);
      setError('Unable to copy automatically. Please select and copy the message manually.');
    }
  };

  const getStatusColor = (status: ComplaintRecord['status']) => {
    const colors: Record<ComplaintRecord['status'], string> = {
      'Draft': 'bg-gray-100 text-gray-800',
      'Ready for submission': 'bg-blue-100 text-blue-800',
      'Submitted by resident': 'bg-purple-100 text-purple-800',
      'Acknowledged': 'bg-indigo-100 text-indigo-800',
      'In progress': 'bg-yellow-100 text-yellow-800',
      'Resolved': 'bg-green-100 text-green-800',
      'Closed': 'bg-gray-100 text-gray-800'
    };

    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-bold text-navy-900">Track Your Complaint</h2>
          <p className="text-sm text-gray-600 mt-1">
            Enter your complaint reference number to check its status.
          </p>
        </div>

        <div className="p-6">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="flex-grow">
              <label htmlFor="referenceNumber" className="block text-sm font-medium text-navy-900 mb-2">
                Reference Number
              </label>
              <input
                type="text"
                id="referenceNumber"
                value={referenceNumber}
                onChange={(e) => setReferenceNumber(e.target.value)}
                placeholder="e.g., ACL-KW-ASA-ABC123"
                className="block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
              />
            </div>

            <div className="self-end">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center px-6 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:opacity-50 h-10"
              >
                {isLoading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>

          {error && (
            <div className="mt-4 rounded-md bg-red-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-red-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">Error</h3>
                  <div className="mt-2 text-sm text-red-700">
                    <p>{error}</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {notFound && (
            <div className="mt-4 rounded-md bg-yellow-50 p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <svg className="h-5 w-5 text-yellow-400" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-yellow-800">Not Found</h3>
                  <div className="mt-2 text-sm text-yellow-700">
                    <p>No complaint found with that reference number. Please check and try again.</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {complaint && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center">
              <h2 className="text-xl font-bold text-navy-900">Complaint Details</h2>
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(complaint.status)}`}>
                {complaint.status}
              </span>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium text-navy-900 mb-4">Complaint Information</h3>
                <dl className="space-y-4">
                  <div>
                    <dt className="text-sm font-medium text-gray-500">Reference Number</dt>
                    <dd className="mt-1 text-sm font-mono text-navy-900">{complaint.referenceNumber}</dd>
                  </div>

                  <div>
                    <dt className="text-sm font-medium text-gray-500">Category</dt>
                    <dd className="mt-1 text-sm text-navy-900">{complaint.category}</dd>
                  </div>

                  <div>
                    <dt className="text-sm font-medium text-gray-500">Date Created</dt>
                    <dd className="mt-1 text-sm text-navy-900">
                      {new Date(complaint.dateCreated).toLocaleDateString()}
                    </dd>
                  </div>

                  <div>
                    <dt className="text-sm font-medium text-gray-500">Location</dt>
                    <dd className="mt-1 text-sm text-navy-900">
                      {complaint.location.landmark}, {complaint.location.town}<br />
                      {complaint.location.lga}, Kwara State
                      {complaint.location.latitude !== undefined && complaint.location.longitude !== undefined && (
                        <>
                          <br />
                          Coordinates: {complaint.location.latitude.toFixed(6)}, {complaint.location.longitude.toFixed(6)}
                        </>
                      )}
                    </dd>
                  </div>
                </dl>
              </div>

              <div>
                <h3 className="text-lg font-medium text-navy-900 mb-4">Routing Information</h3>
                <div className="bg-navy-50 border border-navy-100 rounded-lg p-4">
                  <div className="flex items-start">
                    <div className="flex-shrink-0 h-5 w-5 text-green-500" aria-hidden="true">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                      </svg>
                    </div>
                    <div className="ml-3">
                      <h4 className="text-sm font-medium text-navy-900">Prototype Routing Suggestion</h4>
                      <p className="mt-1 text-sm text-navy-700">
                        Based on your complaint category, the suggested office is:
                      </p>
                      <p className="mt-2 text-sm font-medium text-green-700">
                        {complaint.suggestedOffice}
                      </p>
                      <p className="mt-2 text-xs text-navy-600">
                        Note: This is a prototype suggestion only. Actual routing may vary.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-6">
                  <h4 className="text-sm font-medium text-gray-500">Evidence Summary</h4>
                  <p className="mt-1 text-sm text-navy-900">{complaint.evidenceSummary}</p>
                </div>
              </div>
            </div>

            <div className="mt-6">
              {complaint.emailSubmission && (
                <div className="mt-6 rounded-lg border border-gray-200 bg-white p-5">
                  <h3 className="text-lg font-semibold text-navy-900 mb-4">Government Submission Record</h3>
                  <p className="text-sm text-gray-600">Email submission status</p>
                  <p className="mt-1 font-semibold text-green-700">{complaint.emailSubmission.status}</p>
                  <p className="mt-3 text-sm text-gray-600">Recipient</p>
                  <p className="text-sm text-navy-900">{complaint.emailSubmission.recipient}</p>

                  {complaint.emailSubmission.submittedAt && (
                    <>
                      <p className="mt-3 text-sm text-gray-600">Submission Date</p>
                      <p className="text-sm text-navy-900">
                        {new Date(complaint.emailSubmission.submittedAt).toLocaleString()}
                      </p>
                    </>
                  )}

                  <p className="mt-3 text-sm text-gray-600">Government Acknowledgement</p>
                  <p className="font-semibold text-amber-700">{complaint.emailSubmission.acknowledgementStatus}</p>
                  <p className="mt-4 text-xs text-gray-500">
                    Gmail acceptance does not confirm government receipt or acknowledgement.
                  </p>
                </div>
              )}

              <h3 className="text-lg font-medium text-navy-900 mb-3">Approved Complaint Text</h3>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <pre className="whitespace-pre-wrap text-sm text-gray-700 font-sans">
                  {complaint.approvedComplaintText}
                </pre>
              </div>
            </div>

            <div className="mt-6 space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handlePrepareFollowUp}
                  className="inline-flex items-center px-4 py-2 rounded-md text-white bg-green-600 hover:bg-green-700 font-medium"
                >
                  Prepare Follow-up Message
                </button>
              </div>

              {followUpMessage && (
                <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 space-y-4">
                  <h4 className="font-semibold text-navy-900">Your Follow-up Message</h4>

                  <textarea
                    value={followUpMessage}
                    onChange={(event) => setFollowUpMessage(event.target.value)}
                    rows={13}
                    className="w-full rounded-md border border-gray-300 bg-white p-3 text-sm text-gray-800"
                  />

                  <div className="flex flex-wrap gap-3">
                    <button
                      type="button"
                      onClick={handleCopyFollowUp}
                      className="rounded-md bg-navy-900 px-4 py-2 text-white hover:bg-navy-800"
                    >
                      {copied ? 'Copied!' : 'Copy Message'}
                    </button>

                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(followUpMessage)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-md bg-green-600 px-4 py-2 text-white hover:bg-green-700"
                    >
                      Share via WhatsApp
                    </a>
                  </div>

                  <p className="text-xs text-gray-500">
                    Review the message before sending. Preparing this follow-up does not submit it to a government agency.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
