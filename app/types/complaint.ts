export type ComplaintCategory =
  | 'Damaged Roads'
  | 'Blocked Drainage'
  | 'Waste and Refuse'
  | 'Broken Streetlights'
  | 'Burst Water Pipes'
  | 'Other';

export interface LocationData {
  state: string;
  lga: string;
  town: string;
  landmark: string;
  latitude?: number;
  longitude?: number;
  locationAddress?: string;
}

export interface ComplaintFormData {
  category: ComplaintCategory;
  description: string;
  location: LocationData;
  photo?: File | null;
  useGeolocation: boolean;
}

export interface EmailSubmissionRecord {
  status: 'Not sent' | 'Accepted by Gmail SMTP' | 'Failed';
  recipient: string;
  messageId?: string;
  submittedAt?: string;
  acknowledgementStatus: 'Not acknowledged' | 'Acknowledged';
  acknowledgedAt?: string;
}

export interface ComplaintRecord {
  id: string;
  referenceNumber: string;
  category: ComplaintCategory;
  description: string;
  location: LocationData;
  photoUrl?: string;
  suggestedOffice: string;
  approvedComplaintText: string;
  dateCreated: Date;
  status: 'Draft' | 'Ready for submission' | 'Submitted by resident' | 'Acknowledged' | 'In progress' | 'Resolved' | 'Closed';
  evidenceSummary: string;
  emailSubmission?: EmailSubmissionRecord;
}

export const getCategoryMapping = (category: ComplaintCategory): string => {
  const mappings: Record<ComplaintCategory, string> = {
    'Damaged Roads': 'Roads/Public Works',
    'Blocked Drainage': 'Drainage/Environment',
    'Waste and Refuse': 'Waste/Sanitation',
    'Broken Streetlights': 'Street Lighting/Power',
    'Burst Water Pipes': 'Water Supply',
    'Other': 'General fallback'
  };
  return mappings[category];
};
