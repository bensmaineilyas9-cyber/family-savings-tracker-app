'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { EllipsisIcon, PencilIcon, UserCheckIcon, UserXIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { setMemberActive } from '@/lib/actions'
import { MemberFormDialog, type MemberFormValues } from './member-dialog'

export function MemberMenu({ member }: { member: MemberFormValues }) {
  const router = useRouter()
  const { t } = useI18n()
  const [editOpen, setEditOpen] = useState(false)
  const [pending, startTransition] = useTransition()

  function toggleActive() {
    startTransition(async () => {
      const result = await setMemberActive({
        id: member.id,
        isActive: !member.isActive,
      })

      if (!result.ok) {
        toast.error(result.error)
        return
      }

      toast.success(result.message)
      router.refresh()
    })
  }

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t('memberActionsAria', { name: member.name })}
            />
          }
        >
          <EllipsisIcon aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuGroup>
            <DropdownMenuItem onClick={() => setEditOpen(true)}>
              <PencilIcon aria-hidden />
              {t('editInfo')}
            </DropdownMenuItem>
            <DropdownMenuItem onClick={toggleActive} disabled={pending}>
              {member.isActive ? (
                <UserXIcon aria-hidden />
              ) : (
                <UserCheckIcon aria-hidden />
              )}
              {member.isActive ? t('setInactive') : t('reactivate')}
            </DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <MemberFormDialog open={editOpen} onOpenChange={setEditOpen} member={member} />
    </>
  )
}
