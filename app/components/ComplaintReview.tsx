'use client';

import { ComplaintFormData } from '../types/complaint';

interface ComplaintReviewProps {
  data: ComplaintFormData;
  onApprove: () => void;
  onBack: () => void;
}

export default function ComplaintReview({
  data,
  onApprove,
  onBack
}: ComplaintReviewProps) {
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-navy-900">Review Your Complaint</h2>
        <p className="mt-2 text-gray-600">
          Check the information below carefully before approving your complaint.
        </p>
      </div>

      <div className="space-y-4 rounded-lg border border-gray-200 bg-white p-5">
        <div>
          <p className="text-sm text-gray-500">Problem category</p>
          <p className="font-semibold text-gray-900">{data.category}</p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Description</p>
          <p className="whitespace-pre-wrap text-gray-900">{data.description}</p>
        </div>

        <div>
          <p className="text-sm text-gray-500">Location</p>
          <p className="font-semibold text-gray-900">
            {data.location.landmark}, {data.location.town}, {data.location.lga}, {data.location.state}
          </p>
        </div>

        {data.location.latitude !== undefined && data.location.longitude !== undefined && (
          <div>
            <p className="text-sm text-gray-500">GPS coordinates</p>
            <p className="text-gray-900">
              {data.location.latitude}, {data.location.longitude}
            </p>
          </div>
        )}

        <div>
          <p className="text-sm text-gray-500">Photo evidence</p>
          <p className="text-gray-900">{data.photo?.name || 'No photo attached'}</p>
        </div>
      </div>

      <div className="rounded-lg bg-amber-50 p-4 text-sm text-amber-900">
        Approving this complaint saves a record in this browser. It does not mean the complaint has been sent to or received by a government agency.
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onBack}
          className="rounded-md border border-gray-300 px-6 py-3 font-semibold text-gray-700 hover:bg-gray-50"
        >
          Go Back and Edit
        </button>

        <button
          type="button"
          onClick={onApprove}
          className="rounded-md bg-green-600 px-6 py-3 font-semibold text-white hover:bg-green-700"
        >
          Approve and Save Complaint
        </button>
      </div>
    </div>
  );
}
