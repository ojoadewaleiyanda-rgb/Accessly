'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LocalStorageService } from '../lib/storage';
import { ComplaintRecord } from '../types/complaint';

interface ComplaintSuccessProps {
  referenceNumber: string;
}

export default function ComplaintSuccess({ referenceNumber }: ComplaintSuccessProps) {
  const router = useRouter();
  const [complaint, setComplaint] = useState<ComplaintRecord | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const savedComplaint = LocalStorageService.getComplaint(referenceNumber);
    setComplaint(savedComplaint);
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

  const handleDownloadReceipt = () => {
    if (!complaint) return;

    const date = new Date(complaint.dateCreated).toLocaleString();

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
${complaint.location.latitude !== undefined ? `Coordinates: ${complaint.location.latitude}, ${complaint.location.longitude}` : ''}

COMPLAINT RECORD
----------------------------------------
Suggested Office: ${complaint.suggestedOffice}
Date Created: ${date}
Current Status: ${complaint.status}

${complaint.evidenceSummary ? `Evidence: ${complaint.evidenceSummary}` : ''}

IMPORTANT INFORMATION
----------------------------------------
This receipt confirms that your complaint has been
saved in the Accessly prototype.

It does NOT confirm that the complaint has been
submitted to or received by any government agency.

Keep your reference number to retrieve your record
and prepare follow-up messages.

Accessly
Not officially affiliated with Kwara State Government.
========================================
`;

    const blob = new Blob([receipt], { type: 'text/plain;charset=utf-8' });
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
            <svg className="h-6 w-6 text-green-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div className="ml-3">
            <h3 className="text-lg font-medium text-green-800">Complaint Saved Successfully!</h3>
          </div>
        </div>
      </div>

      <div className="px-6 py-8">
        <div className="text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
            <svg className="h-10 w-10 text-green-600" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <div className="mt-6">
            <h3 className="text-2xl font-bold text-navy-900">Thank You for Reporting</h3>
            <p className="mt-2 text-lg text-gray-600">
              Your complaint has been saved and can be tracked using the reference number below.
            </p>
          </div>

          <div className="mt-8 bg-navy-50 rounded-lg p-6 max-w-md mx-auto">
            <h4 className="text-sm font-medium text-navy-700">Reference Number</h4>
            <p className="mt-1 text-2xl font-bold text-navy-900 font-mono">{referenceNumber}</p>
            <p className="mt-2 text-sm text-navy-600">
              Save this number to track your complaint status.
            </p>
            <button
              type="button"
              onClick={handleCopyReference}
              className="mt-4 rounded-md border border-navy-300 bg-white px-5 py-2 text-sm font-semibold text-navy-900 hover:bg-gray-50"
            >
              {copied ? 'Reference Copied!' : 'Copy Reference Number'}
            </button>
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
              className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Track This Complaint
            </button>
            <button
              type="button"
              onClick={handleNewComplaint}
              className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md shadow-sm text-navy-900 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-navy-500"
            >
              Report Another Issue
            </button>
          </div>
        </div>
      </div>

      <div className="bg-gray-50 px-6 py-4 border-t border-gray-200">
        <div className="flex items-center justify-center">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-yellow-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="ml-3">
            <p className="text-sm text-gray-700">
              <strong>Note:</strong> This is a prototype system. Complaints are stored locally in your browser and are not automatically sent to government agencies.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
