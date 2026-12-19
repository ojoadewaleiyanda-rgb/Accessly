
import 'server-only';

const APPWRITE_ENDPOINT = process.env.APPWRITE_ENDPOINT;
const APPWRITE_PROJECT_ID = process.env.APPWRITE_PROJECT_ID;
const APPWRITE_DATABASE_ID = process.env.APPWRITE_DATABASE_ID;
const APPWRITE_API_KEY = process.env.APPWRITE_API_KEY;

const TABLE_ID = 'complaints_v2';

export class AppwriteRequestError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = 'AppwriteRequestError';
    this.status = status;
  }
}

function getConfig() {
  if (
    !APPWRITE_ENDPOINT ||
    !APPWRITE_PROJECT_ID ||
    !APPWRITE_DATABASE_ID ||
    !APPWRITE_API_KEY
  ) {
    throw new Error('Appwrite server configuration is incomplete.');
  }

  return {
    endpoint: APPWRITE_ENDPOINT.replace(/\/$/, ''),
    projectId: APPWRITE_PROJECT_ID,
    databaseId: APPWRITE_DATABASE_ID,
    apiKey: APPWRITE_API_KEY
  };
}

async function appwriteRequest(
  path: string,
  method: 'GET' | 'POST' | 'PATCH',
  body?: Record<string, unknown>
) {
  const config = getConfig();

  const response = await fetch(`${config.endpoint}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Appwrite-Project': config.projectId,
      'X-Appwrite-Key': config.apiKey
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: 'no-store'
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    console.error('Appwrite request failed:', response.status, result);

    throw new AppwriteRequestError(
      result.message || 'Unable to communicate with Appwrite.',
      response.status
    );
  }

  return result;
}

function tablePath(rowId?: string) {
  const config = getConfig();
  const base = `/tablesdb/${config.databaseId}/tables/${TABLE_ID}/rows`;

  return rowId
    ? `${base}/${encodeURIComponent(rowId)}`
    : base;
}

export async function createComplaintRow(
  rowId: string,
  data: Record<string, unknown>
) {
  return appwriteRequest(
    tablePath(),
    'POST',
    {
      rowId,
      data
    }
  );
}

export async function getComplaintRow(rowId: string) {
  return appwriteRequest(
    tablePath(rowId),
    'GET'
  );
}

export async function updateComplaintRow(
  rowId: string,
  data: Record<string, unknown>
) {
  return appwriteRequest(
    tablePath(rowId),
    'PATCH',
    { data }
  );
}
