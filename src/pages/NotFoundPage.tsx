import { Button } from '@/components/ui'
import { PagePlaceholder } from '@/sections/shared/PagePlaceholder'

export default function NotFoundPage() {
  return (
    <PagePlaceholder eyebrow="404" title="This page could not be found.">
      <Button to="/" variant="text">Return home</Button>
    </PagePlaceholder>
  )
}
