import { ComplaintCategory } from './complaint';

export type RecipientType =
  | 'Ministry'
  | 'Agency'
  | 'Commissioner'
  | 'Permanent Secretary'
  | 'Designated Officer' | 'Government Contact';

export type ContactChannel =
  | 'Email'
  | 'Phone'
  | 'Website Form'
  | 'Government Portal';

export type VerificationStatus =
  | 'Verified'
  | 'Official - Untested'
  | 'Unverified'
  | 'Inactive';

export interface GovernmentRecipient {
  id: string;
  name: string;
  type: RecipientType;
  portfolio?: string;
  parentMinistry?: string;
  responsibilities: ComplaintCategory[];
  email?: string;
  phone?: string;
  channels: ContactChannel[];
  submissionUrl?: string;
  verificationStatus: VerificationStatus;
  lastVerified?: string;
  notes?: string;
  active: boolean;
}

export interface ComplaintRouting {
  category: ComplaintCategory;
  primaryRecipients: string[];
  copiedRecipients: string[];
  routingVerified: boolean;
  notes?: string;
}

