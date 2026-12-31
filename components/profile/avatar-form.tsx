'use client'

import { useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Loader2Icon, RefreshCwIcon } from 'lucide-react'
import { toast } from 'sonner'
import { useI18n } from '@/components/i18n-provider'
import { Button } from '@/components/ui/button'
import { regenerateAvatar } from '@/lib/actions'

export function AvatarForm() {
  const router = useRouter()
  const { t } = useI18n()
  const [pending, startTransition] = useTransition()

  function handleRegenerate() {
    startTransition(async () => {
      try {
        const result = await regenerateAvatar()

        if (!result.ok) {
          toast.error(result.error)
          return
        }

        toast.success(result.message)
        router.refresh()
      } catch {
        toast.error(t('errAvatarUpdate'))
      }
    })
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full sm:w-auto"
      onClick={handleRegenerate}
      disabled={pending}
    >
      {pending ? (
        <Loader2Icon data-icon="inline-start" className="animate-spin" aria-hidden />
      ) : (
        <RefreshCwIcon data-icon="inline-start" aria-hidden />
      )}
      {pending ? t('regeneratingAvatar') : t('regenerateAvatar')}
    </Button>
  )
}
