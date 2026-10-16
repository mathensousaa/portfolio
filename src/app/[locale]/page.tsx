import { LoadingScreen } from '@/components/sections/entrance-screen'
import { Header } from '@/components/sections/header'
import Hero from '@/components/sections/hero'
import { Section } from '@/components/sections/section'

export default function Home() {
  return (
    <>
      <LoadingScreen />
      <Header className="max-w-[1920px]" />
      <Section index={1}>
        <Hero />
      </Section>
      <Section index={2}>
        <h2 id="sobre-heading" className="text-mono-tiny text-muted-foreground">
          [ sobre ]
        </h2>
      </Section>
      <Section index={3}>
        <h2 id="skills-heading" className="text-mono-tiny text-tertiary-foreground">
          [ skills ]
        </h2>
      </Section>
      <Section index={4}>
        <h2 id="projetos-heading" className="text-mono-tiny text-muted-foreground">
          [ projetos ]
        </h2>
      </Section>
      <Section index={5}>
        <h2 id="experiencia-heading" className="text-mono-tiny text-muted-on-cream">
          [ experiencia ]
        </h2>
      </Section>
      <Section index={6}>
        <h2 id="contato-heading" className="text-mono-tiny text-tertiary-foreground">
          [ contato ]
        </h2>
      </Section>
      <Section index={7}>
        <footer>
          <p aria-hidden="true" className="text-mono-tiny text-muted-foreground">
            [ footer ]
          </p>
        </footer>
      </Section>
    </>
  )
}
