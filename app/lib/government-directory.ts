import { ComplaintCategory } from '../types/complaint';
import { GovernmentRecipient, ComplaintRouting } from '../types/government';

export const governmentRecipients: GovernmentRecipient[] = [
  {
    id: 'KWARA-GOVT-GENERAL',
    name: 'Kwara State Government General Contact',
    type: 'Government Contact',
    responsibilities: [
      'Damaged Roads',
      'Blocked Drainage',
      'Waste and Refuse',
      'Broken Streetlights',
      'Burst Water Pipes'
    ],
    email: 'contact@kwarastate.gov.ng',
    channels: ['Email'],
    verificationStatus: 'Verified',
    notes: 'Official general government contact. Department-specific routing and acknowledgement are not yet confirmed.',
    active: true
  }
];

export const complaintRouting: ComplaintRouting[] = [
  {
    category: 'Damaged Roads',
    primaryRecipients: ['KWARA-GOVT-GENERAL'],
    copiedRecipients: [],
    routingVerified: true,
    notes: 'Submitted to the general government contact. Forwarding to the responsible roads department is requested.'
  },
  {
    category: 'Blocked Drainage',
    primaryRecipients: ['KWARA-GOVT-GENERAL'],
    copiedRecipients: [],
    routingVerified: true,
    notes: 'Submitted to the general government contact. Forwarding to the responsible drainage department is requested.'
  },
  {
    category: 'Waste and Refuse',
    primaryRecipients: ['KWARA-GOVT-GENERAL'],
    copiedRecipients: [],
    routingVerified: true,
    notes: 'Submitted to the general government contact. Forwarding to the responsible waste-management department is requested.'
  },
  {
    category: 'Broken Streetlights',
    primaryRecipients: ['KWARA-GOVT-GENERAL'],
    copiedRecipients: [],
    routingVerified: true,
    notes: 'Submitted to the general government contact. Forwarding to the responsible streetlight department is requested.'
  },
  {
    category: 'Burst Water Pipes',
    primaryRecipients: ['KWARA-GOVT-GENERAL'],
    copiedRecipients: [],
    routingVerified: true,
    notes: 'Submitted to the general government contact. Forwarding to the responsible water department is requested.'
  }
];

export const getRoutingForCategory = (category: ComplaintCategory) =>
  complaintRouting.find((route) => route.category === category);

export const getRecipientById = (id: string) =>
  governmentRecipients.find((recipient) => recipient.id === id);

export const getActiveRecipients = () =>
  governmentRecipients.filter(
    (recipient) => recipient.active && recipient.verificationStatus !== 'Inactive'
  );
