import { MemberAvatar } from '@/components/member-avatar'
import { MethodLabel } from '@/components/method-label'
import { ReceiptLink } from '@/components/receipt-link'
import { ReceiptMissingBadge } from '@/components/receipt-missing-badge'
import { ContributionStatusBadge } from '@/components/status-badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getI18n } from '@/lib/i18n/server'
import type { ContributionRow } from '@/lib/queries'
import { cn } from '@/lib/utils'

function Amount({
  row,
  amountLabel,
}: {
  row: ContributionRow
  amountLabel: string
}) {
  return (
    <span
      className={cn(
        'font-mono text-sm tabular-nums',
        row.status === 'rejected'
          ? 'text-muted-foreground line-through'
          : 'font-medium',
      )}
    >
      {amountLabel}
    </span>
  )
}

export async function ContributionsTable({ rows }: { rows: ContributionRow[] }) {
  const { t, formatDate, formatDZD } = await getI18n()

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('colDate')}</TableHead>
              <TableHead>{t('colMember')}</TableHead>
              <TableHead>{t('colMethod')}</TableHead>
              <TableHead>{t('colReceivedBy')}</TableHead>
              <TableHead>{t('colReference')}</TableHead>
              <TableHead>{t('colStatus')}</TableHead>
              <TableHead className="text-end">{t('colAmount')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                  {formatDate(row.paidOn)}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2.5">
                    <MemberAvatar name={row.memberName} seed={row.memberId} size="sm" />
                    <div className="min-w-0">
                      <p className="truncate font-medium">{row.memberName}</p>
                      <p className="truncate text-xs text-muted-foreground">{row.relation}</p>
                    </div>
                  </div>
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <MethodLabel method={row.method} className="text-muted-foreground" />
                </TableCell>
                <TableCell className="whitespace-nowrap text-muted-foreground">
                  {row.recipient}
                </TableCell>
                <TableCell className="whitespace-nowrap">
                  <div className="flex flex-col items-start gap-1">
                    <span
                      className={cn(
                        'text-xs text-muted-foreground',
                        row.method !== 'transfer' && 'font-mono',
                      )}
                    >
                      {row.reference ?? '—'}
                    </span>
                    {row.receiptFilename ? (
                      <ReceiptLink
                        href={`/api/receipts/${row.id}`}
                        label={t('viewReceipt')}
                        ariaLabel={t('viewReceiptAria', {
                          name: row.memberName,
                          date: formatDate(row.paidOn),
                        })}
                      />
                    ) : row.method === 'transfer' ? (
                      <ReceiptMissingBadge label={t('receiptMissingBadge')} />
                    ) : null}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex flex-col items-start gap-1">
                    <ContributionStatusBadge status={row.status} />
                    {row.status === 'rejected' && row.reviewNote ? (
                      <p className="max-w-56 text-xs leading-snug text-muted-foreground">
                        {row.reviewNote}
                      </p>
                    ) : null}
                  </div>
                </TableCell>
                <TableCell className="text-end whitespace-nowrap">
                  <Amount row={row} amountLabel={formatDZD(row.amount)} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <li key={row.id} className="rounded-xl border border-border p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-2.5">
                <MemberAvatar name={row.memberName} seed={row.memberId} size="sm" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{row.memberName}</p>
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <span className="font-mono">{formatDate(row.paidOn)}</span>
                    <span aria-hidden>·</span>
                    <MethodLabel method={row.method} />
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <Amount row={row} amountLabel={formatDZD(row.amount)} />
                <ContributionStatusBadge status={row.status} />
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              {t('inlineReceivedBy', { name: row.recipient })}
              {row.reference
                ? ` · ${t('inlineReference', { ref: row.reference })}`
                : ''}
            </p>
            {row.receiptFilename ? (
              <p className="mt-1.5">
                <ReceiptLink
                  href={`/api/receipts/${row.id}`}
                  label={t('viewReceipt')}
                  ariaLabel={t('viewReceiptAria', {
                    name: row.memberName,
                    date: formatDate(row.paidOn),
                  })}
                />
              </p>
            ) : row.method === 'transfer' ? (
              <p className="mt-1.5">
                <ReceiptMissingBadge label={t('receiptMissingBadge')} />
              </p>
            ) : null}
            {row.status === 'rejected' && row.reviewNote ? (
              <p className="mt-1 text-xs leading-snug text-muted-foreground">
                {row.reviewNote}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  )
}
