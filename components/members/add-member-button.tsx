'use client'

import { useState } from 'react'
import { PlusIcon } from 'lucide-react'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { MemberFormDialog } from './member-dialog'

export function AddMemberButton() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PlusIcon data-icon="inline-start" aria-hidden />
        {t('addMember')}
      </Button>
      <MemberFormDialog open={open} onOpenChange={setOpen} />
    </>
  )
}
