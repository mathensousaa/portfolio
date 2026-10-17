import { SplitReveal } from '@/components/motion/split-reveal'
import { LoadingScreen } from '@/components/sections/entrance-screen'
import { Header } from '@/components/sections/header'
import Hero from '@/components/sections/hero'
import { Section } from '@/components/sections/section'
import { getResume } from '@/lib/api/accessors'

// A Server Component, and it gains no client directive: the two reveal primitives are the only
// client leaves here, and each of them renders the element below verbatim as `children`, so no
// shell heading enters the client module graph. The hero shell is deliberately untouched — the
// hero title is never split (criterion 3).
//
// It awaits the aggregate exactly once and passes the two slices the hero needs down as props
// (D-01): `getResume()` is `cache()`-wrapped and server-only, so this is the one route to
// `socialLinks` without adding a sixth accessor to the frozen Phase 2 surface (D-02).
export default async function Home() {
  const { profile, socialLinks } = await getResume()

  return (
    <>
      <LoadingScreen />
      <Header className="max-w-[1920px]" />
      <Section index={1}>
        <Hero profile={profile} socialLinks={socialLinks} />
      </Section>
      <Section index={2}>
        <SplitReveal variant="heading">
          <h2 id="sobre-heading" className="text-mono-tiny text-muted-foreground">
            [ sobre ]
          </h2>
        </SplitReveal>
      </Section>
      <Section index={3}>
        <SplitReveal variant="heading">
          <h2 id="skills-heading" className="text-mono-tiny text-tertiary-foreground">
            [ skills ]
          </h2>
        </SplitReveal>
      </Section>
      <Section index={4}>
        <SplitReveal variant="heading">
          <h2 id="projetos-heading" className="text-mono-tiny text-muted-foreground">
            [ projetos ]
          </h2>
        </SplitReveal>
      </Section>
      <Section index={5}>
        <SplitReveal variant="heading">
          <h2 id="experiencia-heading" className="text-mono-tiny text-muted-on-cream">
            [ experiencia ]
          </h2>
        </SplitReveal>
      </Section>
      <Section index={6}>
        <SplitReveal variant="heading">
          <h2 id="contato-heading" className="text-mono-tiny text-tertiary-foreground">
            [ contato ]
          </h2>
        </SplitReveal>
      </Section>
      <Section index={7}>
        <footer>
          <SplitReveal variant="eyebrow">
            <p aria-hidden="true" className="text-mono-tiny text-muted-foreground">
              [ footer ]
            </p>
          </SplitReveal>
        </footer>
      </Section>
    </>
  )
}
