/**
 * Client-side file upload helper.
 * Routes files directly through the Express backend to perform server-side image upload and PDF text extraction.
 */
import { getSessionHeaders } from './api';

export interface UploadResult {
  url: string;
  fileName: string;
  fileSize: number;
  extractedText?: string;
}

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export async function uploadImageFile(file: File): Promise<UploadResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Selected file must be an image (JPEG, PNG, WebP, GIF)');
  }

  const formData = new FormData();
  formData.append('file', file);

  const response = await fetch(`${BASE_URL}/upload/image`, {
    method: 'POST',
    headers: getSessionHeaders(),
    body: formData
  });

  const json = await response.json();
  if (!response.ok || !json.success) {
    throw new Error(json.error?.message || 'Server image upload failed');
  }

  return json.data as UploadResult;
}

export async function uploadPdfFile(file: File): Promise<UploadResult> {
  if (file.type !== 'application/pdf' && !file.name.endsWith('.pdf')) {
    throw new Error('Selected file must be a PDF document (.pdf)');
  }

  const formData = new FormData();
  formData.append('file', file);

  console.log(`Sending PDF ${file.name} to server for extraction...`);

  const response = await fetch(`${BASE_URL}/upload/pdf`, {
    method: 'POST',
    headers: getSessionHeaders(),
    body: formData
  });

  const json = await response.json();
  if (!response.ok || !json.success) {
    throw new Error(json.error?.message || 'Server PDF parsing/upload failed');
  }

  console.log(`Server successfully extracted ${json.data.extractedText?.length || 0} characters from PDF.`);

  return json.data as UploadResult;
}
