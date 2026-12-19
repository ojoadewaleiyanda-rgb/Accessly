
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ComplaintStorageService } from '../lib/storage';
import { ComplaintRecord } from '../types/complaint';

interface ComplaintSuccessProps {
  referenceNumber: string;
}

interface EmailDraft {
  subject: string;
  body: string;
}

interface SubmissionResult {
  success: boolean;
  message: string;
}

const TEST_RECIPIENT = 'ojoadewaleiyanda@gmail.com';

export default function ComplaintSuccess({
  referenceNumber
}: ComplaintSuccessProps) {
  const router = useRouter();

  const [complaint, setComplaint] = useState<ComplaintRecord | null>(null);
  const [copied, setCopied] = useState(false);
  const [loading, setLoading] = useState(true);
  const [drafting, setDrafting] = useState(false);
  const [sending, setSending] = useState(false);
  const [emailDraft, setEmailDraft] = useState<EmailDraft | null>(null);
  const [submission, setSubmission] = useState<SubmissionResult | null>(null);

  useEffect(() => {
    let cancelled = false;

    const loadComplaint = async () => {
      try {
        const savedComplaint =
          await ComplaintStorageService.getComplaint(referenceNumber);

        if (!cancelled) {
          setComplaint(savedComplaint);
        }
      } catch (error) {
        console.error('Failed to load complaint:', error);

        if (!cancelled) {
          setSubmission({
            success: false,
            message:
              'Your complaint could not be retrieved. Please refresh the page and try again.'
          });
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadComplaint();

    return () => {
      cancelled = true;
    };
  }, [referenceNumber]);

  const handleTrackComplaint = () => {
    router.push(`/track?ref=${encodeURIComponent(referenceNumber)}`);
  };

  const handleNewComplaint = () => {
    router.push('/report');
  };

  const handleCopyReference = async () => {
    try {
      await navigator.clipboard.writeText(referenceNumber);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt('Copy your complaint reference number:', referenceNumber);
    }
  };

  const handleGenerateDraft = async () => {
    if (!complaint || drafting || sending) return;

    setDrafting(true);
    setSubmission(null);
    setEmailDraft(null);

    try {
      const response = await fetch('/api/submit-complaint', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'draft',
          referenceNumber: complaint.referenceNumber,
          category: complaint.category,
          description: complaint.description,
          location: complaint.location,
          complaintText: complaint.approvedComplaintText
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Lumi could not prepare the email.');
      }

      if (
        !result.draft ||
        typeof result.draft.subject !== 'string' ||
        typeof result.draft.body !== 'string'
      ) {
        throw new Error('Lumi returned an incomplete email draft.');
      }

      setEmailDraft({
        subject: result.draft.subject,
        body: result.draft.body
      });
    } catch (error) {
      setSubmission({
        success: false,
        message:
          error instanceof Error
            ? error.message
            : 'Lumi could not prepare the email. Please try again.'
      });
    } finally {
      setDrafting(false);
    }
  };

  const handleSendEmail = async () => {
    if (!complaint || !emailDraft || sending) return;

    if (!emailDraft.subject.trim() || !emailDraft.body.trim()) {
      setSubmission({
        success: false,
        message: 'Please provide both an email subject and message.'
      });
      return;
    }

    const confirmed = window.confirm(
      `This is a TEST email. It will be sent to ${TEST_RECIPIENT}, not to a government office. Do you want to continue?`
    );

    if (!confirmed) return;

    setSending(true);
    setSubmission(null);

    let emailAccepted = false;

    try {
      const response = await fetch('/api/submit-complaint', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          action: 'send',
          referenceNumber: complaint.referenceNumber,
          subject: emailDraft.subject,
          emailBody: emailDraft.body
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'The test email could not be sent.');
      }

      emailAccepted = true;

      const updatedComplaint: ComplaintRecord = {
        ...complaint,
        emailSubmission: {
          status: 'Accepted by Gmail SMTP',
          recipient: result.recipient,
          messageId: result.messageId,
          submittedAt: result.submittedAt,
          acknowledgementStatus: 'Not acknowledged'
        }
      };

      setComplaint(updatedComplaint);

      try {
        await ComplaintStorageService.updateComplaint(updatedComplaint);
      } catch (storageError) {
        console.error(
          'Test email was accepted but the record could not be updated:',
          storageError
        );
      }

      setSubmission({
        success: true,
        message:
          'Gmail accepted the test email for sending to your test inbox. This does not confirm inbox delivery or government receipt. Your complaint remains saved and has not been submitted to the government.'
      });
    } catch (error) {
      setSubmission({
        success: false,
        message: emailAccepted
          ? 'Gmail accepted the test email, but Accessly could not complete the record update.'
          : error instanceof Error
            ? error.message
            : 'The test email could not be sent. Your complaint remains saved.'
      });
    } finally {
      setSending(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!complaint) return;

    const date = new Date(complaint.dateCreated).toLocaleString();

    const emailStatus = complaint.emailSubmission
      ? `Status: ${complaint.emailSubmission.status}
Recipient: ${complaint.emailSubmission.recipient}
Date: ${
          complaint.emailSubmission.submittedAt
            ? new Date(complaint.emailSubmission.submittedAt).toLocaleString()
            : 'Not available'
        }`
      : 'No email submission recorded.';

    const receipt = `
ACCESSLY
PUBLIC COMPLAINT REPORT RECEIPT
========================================

REFERENCE NUMBER: ${complaint.referenceNumber}

COMPLAINT DETAILS
----------------------------------------
Category: ${complaint.category}
Description: ${complaint.description}

LOCATION
----------------------------------------
State: ${complaint.location.state}
LGA: ${complaint.location.lga}
Town/Community: ${complaint.location.town}
Street/Landmark: ${complaint.location.landmark}
${
  complaint.location.latitude !== undefined
    ? `Coordinates: ${complaint.location.latitude}, ${complaint.location.longitude}`
    : ''
}

COMPLAINT RECORD
----------------------------------------
Suggested Office: ${complaint.suggestedOffice}
Date Created: ${date}
Current Status: ${complaint.status}

${complaint.evidenceSummary ? `Evidence: ${complaint.evidenceSummary}` : ''}

EMAIL TEST RECORD
----------------------------------------
${emailStatus}

IMPORTANT INFORMATION
----------------------------------------
Any Gmail acceptance recorded here relates only to the
email recipient displayed above. It does not confirm
government receipt, acknowledgement or resolution.

Keep your reference number to retrieve your complaint
and prepare follow-up messages.

Accessly is a civic technology initiative supporting
stronger communication between residents and public
institutions across Kwara State.
========================================
`;

    const blob = new Blob([receipt], {
      type: 'text/plain;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `Accessly-Receipt-${referenceNumber}.txt`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
      <div className="bg-green-50 px-6 py-4 border-b border-green-100">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <svg
              className="h-6 w-6 text-green-500"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>

          <div className="ml-3">
            <h3 className="text-lg font-medium text-green-800">
              Complaint Saved Successfully!
            </h3>
          </div>
        </div>
      </div>

      <div className="px-6 py-8">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
            <svg
              className="h-10 w-10 text-green-600"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>

          <div className="mt-6">
            <h3 className="text-2xl font-bold text-navy-900">
              Thank You for Reporting
            </h3>

            <p className="mt-2 text-lg text-gray-600">
              Your complaint has been saved in Accessly. You can prepare a
              professional email for submission.
            </p>
          </div>

          <div className="mt-8 bg-navy-50 rounded-lg p-6 max-w-md mx-auto">
            <h4 className="text-sm font-medium text-navy-700">
              Reference Number
            </h4>

            <p className="mt-1 text-2xl font-bold text-navy-900 font-mono">
              {referenceNumber}
            </p>

            <p className="mt-2 text-sm text-navy-600">
              Save this number to track your complaint.
            </p>

            <button
              type="button"
              onClick={handleCopyReference}
              className="mt-4 rounded-md border border-navy-300 bg-white px-5 py-2 text-sm font-semibold text-navy-900 hover:bg-gray-50"
            >
              {copied ? 'Reference Copied!' : 'Copy Reference Number'}
            </button>
          </div>

          <div className="mt-8 rounded-lg border border-blue-200 bg-blue-50 p-5 text-left">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <h4 className="text-lg font-bold text-navy-900">
                Prepare Your Email with Lumi
              </h4>

              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                TEST MODE
              </span>
            </div>

            <p className="mt-2 text-sm text-gray-700">
              Lumi will turn your approved complaint into a clear,
              professional email. Review the draft and make any changes before
              sending.
            </p>

            <div className="mt-4 rounded-md border border-amber-200 bg-amber-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-amber-800">
                Test email recipient
              </p>

              <p className="mt-1 font-semibold text-navy-900">
                {TEST_RECIPIENT}
              </p>

              <p className="mt-2 text-xs text-amber-900">
                This is your test inbox. No email will be sent to a government
                office during this test.
              </p>
            </div>

            <button
              type="button"
              onClick={handleGenerateDraft}
              disabled={!complaint || loading || drafting || sending}
              className="mt-5 w-full rounded-md bg-blue-700 px-6 py-3 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading
                ? 'Loading Complaint...'
                : drafting
                  ? 'Lumi is Writing Your Email...'
                  : emailDraft
                    ? 'Regenerate Email with Lumi'
                    : 'Prepare Email with Lumi'}
            </button>

            {emailDraft && (
              <div className="mt-6 rounded-md border border-gray-200 bg-white p-4">
                <div className="mb-4">
                  <h5 className="font-bold text-navy-900">
                    Review Your Email
                  </h5>

                  <p className="mt-1 text-xs text-gray-500">
                    You can edit both fields before sending.
                  </p>
                </div>

                <label
                  htmlFor="email-subject"
                  className="block text-sm font-semibold text-gray-700"
                >
                  Email Subject
                </label>

                <input
                  id="email-subject"
                  type="text"
                  value={emailDraft.subject}
                  onChange={event =>
                    setEmailDraft({
                      ...emailDraft,
                      subject: event.target.value
                    })
                  }
                  maxLength={250}
                  className="mt-2 w-full rounded-md border border-gray-300 px-3 py-3 text-sm text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />

                <label
                  htmlFor="email-body"
                  className="mt-5 block text-sm font-semibold text-gray-700"
                >
                  Email Message
                </label>

                <textarea
                  id="email-body"
                  value={emailDraft.body}
                  onChange={event =>
                    setEmailDraft({
                      ...emailDraft,
                      body: event.target.value
                    })
                  }
                  rows={16}
                  maxLength={12000}
                  className="mt-2 w-full rounded-md border border-gray-300 px-3 py-3 text-sm leading-6 text-gray-900 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />

                <p className="mt-2 text-xs text-gray-500">
                  Check the details carefully. This email will be sent exactly
                  as shown above.
                </p>

                <button
                  type="button"
                  onClick={handleSendEmail}
                  disabled={
                    sending ||
                    !emailDraft.subject.trim() ||
                    !emailDraft.body.trim()
                  }
                  className="mt-5 w-full rounded-md bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {sending ? 'Sending Test Email...' : 'Send Test Email'}
                </button>
              </div>
            )}

            {submission && (
              <div
                role="status"
                className={`mt-4 rounded-md p-4 text-sm ${
                  submission.success
                    ? 'bg-green-100 text-green-900'
                    : 'bg-red-50 text-red-800'
                }`}
              >
                <p className="font-semibold">
                  {submission.success
                    ? 'Test email accepted'
                    : 'Email operation unsuccessful'}
                </p>

                <p className="mt-1">{submission.message}</p>
              </div>
            )}

            <p className="mt-4 text-xs text-gray-600">
              Accessly is currently testing its email integration. Gmail
              acceptance does not guarantee inbox delivery and does not mean a
              government office has received or acknowledged your complaint.
            </p>
          </div>

          <div className="mt-6">
            <button
              type="button"
              onClick={handleDownloadReceipt}
              disabled={!complaint}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3 border border-green-600 text-base font-semibold rounded-md text-green-700 bg-white hover:bg-green-50 disabled:opacity-50"
            >
              Download Complaint Receipt
            </button>
          </div>

          <div className="mt-8 flex flex-col sm:flex-row justify-center gap-4">
            <button
              type="button"
              onClick={handleTrackComplaint}
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700"
            >
              Track This Complaint
            </button>

            <button
              type="button"
              onClick={handleNewComplaint}
              className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md shadow-sm text-navy-900 bg-white hover:bg-gray-50"
            >
              Report Another Issue
            </button>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
        <p className="text-sm text-center text-gray-700">
          <strong>Note:</strong> Complaints are stored in Accessly&apos;s central
          database. Government acknowledgement and resolution are tracked
          separately.
        </p>
      </div>
    </div>
  );
}
