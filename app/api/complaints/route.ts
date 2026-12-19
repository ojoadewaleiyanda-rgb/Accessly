
import { NextRequest, NextResponse } from 'next/server';
import {
  AppwriteRequestError,
  createComplaintRow,
  getComplaintRow,
  updateComplaintRow
} from '../../lib/appwrite';

const LGA_CODES: Record<string, string> = {
  asa: 'ASA',
  baruten: 'BAR',
  edu: 'EDU',
  ekiti: 'EKI',
  ifelodun: 'IFE',
  'ilorin east': 'ILE',
  'ilorin south': 'ILS',
  'ilorin west': 'ILW',
  irepodun: 'IRE',
  isin: 'ISI',
  kaiama: 'KAI',
  moro: 'MOR',
  offa: 'OFF',
  'oke ero': 'OKE',
  oyun: 'OYU',
  patigi: 'PAT'
};

function convertRow(row: Record<string, unknown>) {
  let location = {};
  let emailSubmission;

  try {
    location = typeof row.location === 'string'
      ? JSON.parse(row.location)
      : row.location || {};
  } catch {
    location = {};
  }

  try {
    emailSubmission = typeof row.emailSubmission === 'string'
      ? JSON.parse(row.emailSubmission)
      : row.emailSubmission;
  } catch {
    emailSubmission = undefined;
  }

  return {
    id: row.$id,
    referenceNumber: row.referenceNumber,
    category: row.category,
    description: row.description,
    location,
    suggestedOffice: row.suggestedOffice,
    approvedComplaintText: row.approvedComplaintText,
    dateCreated: row.dateCreated,
    status: row.status,
    evidenceSummary: row.evidenceSummary,
    ...(emailSubmission ? { emailSubmission } : {})
  };
}

function getLgaCode(lga: string): string {
  const code = LGA_CODES[lga.trim().toLowerCase()];

  if (!code) {
    throw new Error(
      'Please select a valid Kwara State Local Government Area.'
    );
  }

  return code;
}

async function createWithSequentialReference(
  lga: string,
  data: Record<string, unknown>
) {
  const lgaCode = getLgaCode(lga);

  // Existing random references do not affect this sequence.
  // Sequential references are allocated by attempting unique Appwrite row IDs.
  for (let number = 1; number <= 999999; number++) {
    const suffix = String(number).padStart(2, '0');
    const referenceNumber = `ACL-KW-${lgaCode}-${suffix}`;

    try {
      const row = await createComplaintRow(referenceNumber, {
        ...data,
        referenceNumber
      });

      return row;
    } catch (error) {
      if (
        error instanceof AppwriteRequestError &&
        error.status === 409
      ) {
        continue;
      }

      throw error;
    }
  }

  throw new Error(
    'Unable to generate a complaint reference number. Please try again.'
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (
      !body.category ||
      !body.description ||
      !body.location ||
      !body.location.lga ||
      !body.suggestedOffice ||
      !body.approvedComplaintText
    ) {
      return NextResponse.json(
        { error: 'Incomplete complaint information.' },
        { status: 400 }
      );
    }

    const data = {
      category: body.category,
      description: body.description,
      location: JSON.stringify(body.location),
      suggestedOffice: body.suggestedOffice,
      approvedComplaintText: body.approvedComplaintText,
      status: body.status || 'Ready for submission',
      evidenceSummary: body.evidenceSummary || '',
      emailSubmission: '',
      dateCreated: new Date(body.dateCreated || Date.now()).toISOString()
    };

    const row = await createWithSequentialReference(
      body.location.lga,
      data
    );

    return NextResponse.json(
      {
        success: true,
        complaint: convertRow(row)
      },
      { status: 201 }
    );

  } catch (error) {
    console.error('Complaint creation failed:', error);

    return NextResponse.json(
      {
        error: error instanceof Error
          ? error.message
          : 'Unable to save complaint.'
      },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    const referenceNumber = request.nextUrl.searchParams.get('ref');

    if (!referenceNumber) {
      return NextResponse.json(
        { error: 'Complaint reference number is required.' },
        { status: 400 }
      );
    }

    const row = await getComplaintRow(referenceNumber);

    return NextResponse.json({
      success: true,
      complaint: convertRow(row)
    });

  } catch (error) {
    console.error('Complaint retrieval failed:', error);

    return NextResponse.json(
      { error: 'Complaint not found or unavailable.' },
      { status: 404 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const referenceNumber = body.referenceNumber;

    if (!referenceNumber) {
      return NextResponse.json(
        { error: 'Complaint reference number is required.' },
        { status: 400 }
      );
    }

    const data: Record<string, unknown> = {};

    if (body.status !== undefined) {
      data.status = body.status;
    }

    if (body.emailSubmission !== undefined) {
      data.emailSubmission = JSON.stringify(body.emailSubmission);
    }

    if (body.evidenceSummary !== undefined) {
      data.evidenceSummary = body.evidenceSummary;
    }

    if (body.approvedComplaintText !== undefined) {
      data.approvedComplaintText = body.approvedComplaintText;
    }

    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: 'No complaint fields were provided for updating.' },
        { status: 400 }
      );
    }

    const row = await updateComplaintRow(referenceNumber, data);

    return NextResponse.json({
      success: true,
      complaint: convertRow(row)
    });

  } catch (error) {
    console.error('Complaint update failed:', error);

    return NextResponse.json(
      { error: 'Unable to update complaint.' },
      { status: 500 }
    );
  }
}
