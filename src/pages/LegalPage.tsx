import { Container, Section } from '@/components/ui'
import { legal, project } from '@/content/project'
import { PagePlaceholder } from '@/sections/shared/PagePlaceholder'

const titles = { privacy: 'Privacy policy', terms: 'Terms of use', disclaimer: 'Disclaimer' } as const

export default function LegalPage({ kind }: { kind: keyof typeof titles }) {
  return (
    <>
      <PagePlaceholder eyebrow="Legal" title={titles[kind]} />
      {kind === 'disclaimer' && (
        <Section>
          <Container className="max-w-3xl space-y-6">
            <p>RERA registration: {project.rera.number}</p>
            <p>{legal.brochureDisclaimer}</p>
            <p>{legal.floorPlanNote}</p>
          </Container>
        </Section>
      )}
    </>
  )
}
