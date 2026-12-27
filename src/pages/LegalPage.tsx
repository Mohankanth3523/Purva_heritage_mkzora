import { Container, Section } from '@/components/ui'
import { contact } from '@/content/contact'
import { legal, project } from '@/content/project'
import { PagePlaceholder } from '@/sections/shared/PagePlaceholder'

const titles = { privacy: 'Privacy policy', terms: 'Terms of use', disclaimer: 'Disclaimer' } as const

export default function LegalPage({ kind }: { kind: keyof typeof titles }) {
  return (
    <>
      <PagePlaceholder eyebrow="Legal" title={titles[kind]} />
      {kind === 'privacy' && (
        <Section>
          <Container className="max-w-3xl space-y-6 text-stone-500">
            <p>
              This notice explains what happens to the details you share through the enquiry form on this website. It is
              written for the Digital Personal Data Protection Act, 2023.
            </p>
            <h2 className="font-display text-h3 text-charcoal-900">What we collect</h2>
            <p>
              When you request a call back we receive your name, phone number and, if you give them, your email address,
              the home you are interested in, your budget, the best time to call and any note you add. We also record the
              page you arrived on and the advertising campaign that brought you here, if any, and the time you gave consent.
            </p>
            <h2 className="font-display text-h3 text-charcoal-900">Why we use it</h2>
            <p>
              Only to respond to your enquiry about {project.name}: to call, WhatsApp or email you with apartment details,
              pricing and site-visit arrangements. We do not sell your details or share them with other businesses for
              their own marketing.
            </p>
            <h2 className="font-display text-h3 text-charcoal-900">Who can see it</h2>
            <p>
              The {project.name} sales team, through a secure, access-controlled sales system. Each sales executive sees only
              the enquiries assigned to them. The data is stored with Cloudflare, our hosting provider.
            </p>
            <h2 className="font-display text-h3 text-charcoal-900">How long we keep it</h2>
            <p>For as long as your enquiry is active, and no longer than two years after our last contact with you, unless the law requires us to keep it longer.</p>
            <h2 className="font-display text-h3 text-charcoal-900">Your choices</h2>
            <p>
              You can withdraw your consent, ask what we hold about you, or ask us to correct or delete it at any time: call or
              WhatsApp {contact.phone}. Withdrawing consent stops further contact; it does not affect contact made before.
            </p>
            <p>
              Messages you send us on WhatsApp are also handled under WhatsApp&apos;s own privacy policy. Using the WhatsApp
              and call buttons does not send any details through this website.
            </p>
          </Container>
        </Section>
      )}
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
