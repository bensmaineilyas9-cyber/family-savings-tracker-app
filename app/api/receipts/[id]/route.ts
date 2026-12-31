import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { getAppSession } from '@/lib/auth-session'
import { db } from '@/lib/db'
import { contributions } from '@/lib/db/schema'
import { getReceipt } from '@/lib/receipts'

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const session = await getAppSession()
  if (!session) {
    return new NextResponse('Unauthorized', { status: 401 })
  }

  const { id } = await params
  if (!/^\d+$/.test(id)) {
    return new NextResponse('Not found', { status: 404 })
  }

  const [row] = await db
    .select({
      receiptKey: contributions.receiptKey,
      receiptFilename: contributions.receiptFilename,
    })
    .from(contributions)
    .where(eq(contributions.id, Number(id)))
    .limit(1)

  if (!row?.receiptKey) {
    return new NextResponse('Not found', { status: 404 })
  }

  try {
    const object = await getReceipt(row.receiptKey)
    if (!object.Body) {
      return new NextResponse('Not found', { status: 404 })
    }

    const filename = encodeURIComponent(row.receiptFilename || 'receipt.pdf')
    const stream = object.Body.transformToWebStream()

    return new NextResponse(stream as unknown as BodyInit, {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `inline; filename="receipt.pdf"; filename*=UTF-8''${filename}`,
        'X-Content-Type-Options': 'nosniff',
        'Cache-Control': 'private, max-age=3600',
      },
    })
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }
}
