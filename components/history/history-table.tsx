import { Badge } from '@/components/ui/badge'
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
import type { HistoryEntry } from '@/lib/queries'
import { cn } from '@/lib/utils'

function KindBadge({
  kind,
  label,
}: {
  kind: HistoryEntry['kind']
  label: string
}) {
  return (
    <Badge
      variant="outline"
      className={cn(
        'gap-1.5',
        kind === 'withdrawal'
          ? 'border-destructive/25 bg-destructive/10 text-destructive'
          : 'border-success/25 bg-success/10 text-success',
      )}
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </Badge>
  )
}

function CompletedBadge({ label }: { label: string }) {
  return (
    <Badge
      variant="outline"
      className="gap-1.5 border-border bg-muted text-muted-foreground"
    >
      <span aria-hidden className="size-1.5 rounded-full bg-current" />
      {label}
    </Badge>
  )
}

function Amount({ row, label }: { row: HistoryEntry; label: string }) {
  if (row.kind === 'withdrawal') {
    return (
      <span className="font-mono text-sm font-medium tabular-nums text-destructive">
        -{label}
      </span>
    )
  }

  return (
    <span
      className={cn(
        'font-mono text-sm tabular-nums',
        row.status === 'rejected'
          ? 'text-muted-foreground line-through'
          : 'font-medium',
      )}
    >
      {label}
    </span>
  )
}

export async function HistoryTable({ rows }: { rows: HistoryEntry[] }) {
  const { t, formatDate, formatDZD } = await getI18n()

  function typeLabel(row: HistoryEntry) {
    return row.kind === 'withdrawal' ? t('typeWithdrawal') : t('typeContribution')
  }

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('colDate')}</TableHead>
              <TableHead>{t('colMember')}</TableHead>
              <TableHead>{t('colType')}</TableHead>
              <TableHead>{t('colDetails')}</TableHead>
              <TableHead>{t('colStatus')}</TableHead>
              <TableHead className="text-end">{t('colAmount')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => {
              const date = row.kind === 'withdrawal' ? row.withdrawnOn : row.paidOn
              return (
                <TableRow key={`${row.kind}-${row.id}`}>
                  <TableCell className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                    {formatDate(date)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2.5">
                      <MemberAvatar
                        name={row.memberName}
                        avatarUrl={row.avatarUrl}
                        seed={row.memberId}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium">{row.memberName}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    <div className="flex flex-col items-start gap-1.5">
                      <KindBadge kind={row.kind} label={typeLabel(row)} />
                      {row.kind === 'contribution' ? (
                        <MethodLabel
                          method={row.method}
                          className="text-xs text-muted-foreground"
                        />
                      ) : null}
                    </div>
                  </TableCell>
                  <TableCell>
                    {row.kind === 'withdrawal' ? (
                      <p className="max-w-64 text-sm leading-snug text-muted-foreground">
                        {row.note ?? '—'}
                      </p>
                    ) : (
                      <div className="flex flex-col items-start gap-1">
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
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </div>
                    )}
                  </TableCell>
                  <TableCell>
                    {row.kind === 'withdrawal' ? (
                      <CompletedBadge label={t('statusCompleted')} />
                    ) : (
                      <div className="flex flex-col items-start gap-1">
                        <ContributionStatusBadge status={row.status} />
                        {row.status === 'rejected' && row.reviewNote ? (
                          <p className="max-w-56 text-xs leading-snug text-muted-foreground">
                            {row.reviewNote}
                          </p>
                        ) : null}
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-end whitespace-nowrap">
                    <Amount row={row} label={formatDZD(row.amount)} />
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <ul className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => {
          const date = row.kind === 'withdrawal' ? row.withdrawnOn : row.paidOn
          return (
            <li key={`${row.kind}-${row.id}`} className="rounded-xl border border-border p-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-2.5">
                  <MemberAvatar
                    name={row.memberName}
                    avatarUrl={row.avatarUrl}
                    seed={row.memberId}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{row.memberName}</p>
                    <p className="flex items-center gap-1 text-xs text-muted-foreground">
                      <span className="font-mono">{formatDate(date)}</span>
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  <Amount row={row} label={formatDZD(row.amount)} />
                  {row.kind === 'withdrawal' ? (
                    <CompletedBadge label={t('statusCompleted')} />
                  ) : (
                    <ContributionStatusBadge status={row.status} />
                  )}
                </div>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-2">
                <KindBadge kind={row.kind} label={typeLabel(row)} />
                {row.kind === 'contribution' ? (
                  <MethodLabel
                    method={row.method}
                    className="text-xs text-muted-foreground"
                  />
                ) : null}
              </div>

              {row.kind === 'withdrawal' ? (
                row.note ? (
                  <p className="mt-2 text-xs leading-snug text-muted-foreground">
                    {row.note}
                  </p>
                ) : null
              ) : (
                <>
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
                </>
              )}
            </li>
          )
        })}
      </ul>
    </>
  )
}
