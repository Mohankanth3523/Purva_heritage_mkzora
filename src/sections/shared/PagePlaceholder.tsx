import { Container, Eyebrow, Heading, Section } from '@/components/ui'

/** Temporary page body until the section is designed and built. */
export function PagePlaceholder({ eyebrow, title, children }: { eyebrow: string; title: string; children?: React.ReactNode }) {
  return (
    <Section tone="dark" className="flex min-h-[70vh] items-end pt-[calc(var(--spacing-nav)+6rem)]">
      <Container>
        <Eyebrow>{eyebrow}</Eyebrow>
        <Heading level={1} size="h1" className="mt-6 max-w-3xl">
          {title}
        </Heading>
        {children && <div className="mt-8 max-w-2xl text-stone-300">{children}</div>}
      </Container>
    </Section>
  )
}
