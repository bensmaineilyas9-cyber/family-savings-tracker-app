import { MemberAvatar } from '@/components/member-avatar'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getI18n } from '@/lib/i18n/server'
import type { WithdrawalRow } from '@/lib/queries'

export async function WithdrawalsTable({ rows }: { rows: WithdrawalRow[] }) {
  const { t, formatDate, formatDZD } = await getI18n()

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t('colDate')}</TableHead>
              <TableHead>{t('colMember')}</TableHead>
              <TableHead>{t('colNote')}</TableHead>
              <TableHead className="text-end">{t('colAmount')}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id}>
                <TableCell className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                  {formatDate(row.withdrawnOn)}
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
                <TableCell>
                  <p className="max-w-64 text-sm leading-snug text-muted-foreground">
                    {row.note ?? '—'}
                  </p>
                </TableCell>
                <TableCell className="text-end whitespace-nowrap">
                  <span className="font-mono text-sm font-medium tabular-nums text-destructive">
                    -{formatDZD(row.amount)}
                  </span>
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
                <MemberAvatar
                  name={row.memberName}
                  avatarUrl={row.avatarUrl}
                  seed={row.memberId}
                  size="sm"
                />
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{row.memberName}</p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {formatDate(row.withdrawnOn)}
                  </p>
                </div>
              </div>
              <span className="shrink-0 font-mono text-sm font-medium tabular-nums text-destructive">
                -{formatDZD(row.amount)}
              </span>
            </div>
            {row.note ? (
              <p className="mt-2 text-xs leading-snug text-muted-foreground">{row.note}</p>
            ) : null}
          </li>
        ))}
      </ul>
    </>
  )
}
