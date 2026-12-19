
'use client';

import { ComplaintRecord } from '../types/complaint';

async function handleResponse(response: Response) {
  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      result.error || 'The complaint service is currently unavailable.'
    );
  }

  return result;
}

function normaliseComplaint(
  complaint: ComplaintRecord
): ComplaintRecord {
  return {
    ...complaint,
    dateCreated: new Date(complaint.dateCreated)
  };
}

export class ComplaintStorageService {
  static async saveComplaint(
    complaint: ComplaintRecord
  ): Promise<ComplaintRecord> {
    const response = await fetch('/api/complaints', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        category: complaint.category,
        description: complaint.description,
        location: complaint.location,
        suggestedOffice: complaint.suggestedOffice,
        approvedComplaintText: complaint.approvedComplaintText,
        status: complaint.status,
        evidenceSummary: complaint.evidenceSummary,
        dateCreated: complaint.dateCreated
      })
    });

    const result = await handleResponse(response);

    if (!result.complaint) {
      throw new Error('The complaint was saved, but no reference was returned.');
    }

    return normaliseComplaint(result.complaint);
  }

  static async getComplaint(
    referenceNumber: string
  ): Promise<ComplaintRecord | null> {
    const response = await fetch(
      `/api/complaints?ref=${encodeURIComponent(referenceNumber.trim())}`,
      {
        method: 'GET',
        cache: 'no-store'
      }
    );

    if (response.status === 404) {
      return null;
    }

    const result = await handleResponse(response);

    return result.complaint
      ? normaliseComplaint(result.complaint)
      : null;
  }

  static async updateComplaint(
    updatedComplaint: ComplaintRecord
  ): Promise<void> {
    const response = await fetch('/api/complaints', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        referenceNumber: updatedComplaint.referenceNumber,
        status: updatedComplaint.status,
        emailSubmission: updatedComplaint.emailSubmission
      })
    });

    await handleResponse(response);
  }
}
