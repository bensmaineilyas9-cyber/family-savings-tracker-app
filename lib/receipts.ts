import { randomUUID } from 'node:crypto'
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { extractText, getDocumentProxy } from 'unpdf'
import { MAX_RECEIPT_BYTES } from './receipt-limits'

const RECEIPTS_BUCKET = 'fund-receipts'

let s3: S3Client | null = null

function storage() {
  if (s3) return s3

  const endpoint = process.env.AWS_ENDPOINT_URL_S3
  const region = process.env.AWS_REGION
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY

  if (!endpoint || !region || !accessKeyId || !secretAccessKey) {
    throw new Error('Receipt storage is not configured')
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
      Bucket: RECEIPTS_BUCKET,
      Key: key,
      Body: bytes,
      ContentType: 'application/pdf',
    }),
  )
  return key
}

export async function deleteReceipt(key: string) {
  await storage().send(new DeleteObjectCommand({ Bucket: RECEIPTS_BUCKET, Key: key }))
}

export async function getReceipt(key: string) {
  return storage().send(new GetObjectCommand({ Bucket: RECEIPTS_BUCKET, Key: key }))
}

const RECIPIENT_LABEL =
  /(?:nom\s+(?:(?:du|de\s+la)\s+)?)?b[eéèê]n[eéèê]ficiaire|au\s+profit\s+de|beneficiary|اسم\s+المستفيد|المستفيد|المستلم|المرسل\s+إليه|لصالح|لفائدة/iu

const FIELD_BOUNDARY =
  /(?:\s(?:compte|rib|iban|montant|date|banque|agence|devise|r[ée]f[ée]rence|motif|libell[ée]|op[ée]ration|total|frais|t[ée]l[ée]phone|adresse)\b|المبلغ|التاريخ|الحساب|البنك|الوكالة|المرجع|العملية|العنوان)/iu

function cleanCandidate(raw: string): string | null {
  let value = raw.replace(/^[\s:：\-–—=|]+/, '')
  const boundary = value.search(FIELD_BOUNDARY)
  if (boundary > 0) value = value.slice(0, boundary)

  value = value
    .replace(/[\s:：\-–—=|,.;]+$/, '')
    .replace(/\s+/g, ' ')
    .trim()

  if (value.length < 2) return null
  if (value.length > 60) value = value.slice(0, 60).trim()
  if (!/\p{L}{2,}/u.test(value)) return null

  const digits = (value.match(/\d/g) ?? []).length
  if (digits / value.length > 0.35) return null

  return value
}

function findRecipient(text: string): string | null {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, ' ').trim())

  for (let index = 0; index < lines.length; index++) {
    const match = RECIPIENT_LABEL.exec(lines[index])
    if (!match) continue

    const rest = lines[index]
      .slice(match.index + match[0].length)
      .replace(/^[\s:：\-–—=|]+/, '')

    if (rest) {
      const value = cleanCandidate(rest)
      if (value) return value
      continue
    }

    const nextLine = cleanCandidate(lines[index + 1] ?? '')
    if (nextLine) return nextLine
  }

  return null
}

export async function extractReceiptRecipient(bytes: Uint8Array): Promise<string | null> {
  let pdf: Awaited<ReturnType<typeof getDocumentProxy>> | undefined

  try {
    pdf = await getDocumentProxy(bytes)
    const { text } = await extractText(pdf, { mergePages: true })
    return findRecipient(text)
  } catch {
    return null
  } finally {
    if (pdf) await pdf.loadingTask.destroy().catch(() => {})
  }
}
