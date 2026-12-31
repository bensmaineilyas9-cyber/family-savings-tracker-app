import { randomUUID } from 'node:crypto'
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { MAX_RECEIPT_BYTES } from './receipt-limits'

const DEFAULT_RECEIPTS_BUCKET = 'my-bucket'

function receiptsBucket() {
  return process.env.RECEIPTS_BUCKET || DEFAULT_RECEIPTS_BUCKET
}

let s3: S3Client | null = null

function storage() {
  if (s3) return s3

  const endpoint = process.env.AWS_ENDPOINT_URL_S3
  const region = process.env.AWS_REGION
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY

  if (!endpoint || !region || !accessKeyId || !secretAccessKey) {
    const missing = [
      ['AWS_ENDPOINT_URL_S3', endpoint],
      ['AWS_REGION', region],
      ['AWS_ACCESS_KEY_ID', accessKeyId],
      ['AWS_SECRET_ACCESS_KEY', secretAccessKey],
    ]
      .filter(([, value]) => !value)
      .map(([name]) => name)

    throw new Error(`Receipt storage is not configured: missing ${missing.join(', ')}`)
  }

  s3 = new S3Client({
    endpoint,
    region,
    forcePathStyle: true,
    credentials: { accessKeyId, secretAccessKey },
  })
  return s3
}

export type PdfUpload =
  | { ok: true; bytes: Uint8Array; filename: string }
  | { ok: false; reason: 'missing' | 'type' | 'size' }

function isFileLike(value: unknown): value is File {
  if (typeof value !== 'object' || value === null) return false
  const file = value as File
  return (
    typeof file.arrayBuffer === 'function' &&
    typeof file.size === 'number' &&
    typeof file.name === 'string'
  )
}

function safeFilename(name: string) {
  const cleaned = name
    .replace(/[\u0000-\u001f\\/]+/g, '_')
    .replace(/\s+/g, ' ')
    .trim()
  return (cleaned || 'receipt.pdf').slice(0, 120)
}

export async function readPdfUpload(value: unknown): Promise<PdfUpload> {
  if (!isFileLike(value) || value.size === 0) return { ok: false, reason: 'missing' }
  if (value.size > MAX_RECEIPT_BYTES) return { ok: false, reason: 'size' }

  const namedPdf = value.name.toLowerCase().endsWith('.pdf')
  if (value.type !== 'application/pdf' && !namedPdf) return { ok: false, reason: 'type' }

  const bytes = new Uint8Array(await value.arrayBuffer())
  const signature = new TextDecoder().decode(bytes.subarray(0, 5))
  if (signature !== '%PDF-') return { ok: false, reason: 'type' }

  return { ok: true, bytes, filename: safeFilename(value.name) }
}

export async function putReceipt(bytes: Uint8Array, memberId: number) {
  const key = `receipts/${memberId}/${randomUUID()}.pdf`
  await storage().send(
    new PutObjectCommand({
      Bucket: receiptsBucket(),
      Key: key,
      Body: bytes,
      ContentType: 'application/pdf',
    }),
  )
  return key
}

export async function deleteReceipt(key: string) {
  await storage().send(new DeleteObjectCommand({ Bucket: receiptsBucket(), Key: key }))
}

export async function getReceipt(key: string) {
  return storage().send(new GetObjectCommand({ Bucket: receiptsBucket(), Key: key }))
}
