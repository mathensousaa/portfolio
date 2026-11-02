import { About } from '@/components/sections/about'
import { Contact } from '@/components/sections/contact'
import { LoadingScreen } from '@/components/sections/entrance-screen'
import { Experience } from '@/components/sections/experience'
import { Footer } from '@/components/sections/footer'
import { Header } from '@/components/sections/header'
import Hero from '@/components/sections/hero'
import { Projects } from '@/components/sections/projects'
import { Section } from '@/components/sections/section'
import { Skills } from '@/components/sections/skills'
import { getResume } from '@/lib/api/accessors'

// A Server Component, and it gains no client directive: the reveal primitives are the only client
// leaves on the page, each of them rendering the element below verbatim as `children`, so no shell
// heading enters the client module graph.
//
// Phase 6 moved the last three placeholder headings and the footer out of this file and into the
// four section components, so the page now carries **no reveal wrapper at all** — that is what takes
// `scripts/probe/phase-03-primitives.ts`'s page-surface tuple to `0/0/0/0`, and why both committed
// probe pins are amended in the same commit as this move (D-09). The hero shell is deliberately
// untouched — the hero title is never split.
//
// It awaits the aggregate exactly once and passes the slices each section needs down as props
// (D-05): `getResume()` is `cache()`-wrapped and server-only, so this is the one route to
// `socialLinks` without adding a sixth accessor to the frozen Phase 2 surface (D-02).
export default async function Home() {
  const { profile, socialLinks, skills, experiences, projects } = await getResume()

  return (
    <>
      <LoadingScreen />
      <Header className="max-w-[1920px]" />
      {/*
        The light field's pair (V12-LIGHT-01) — the two leading shells are the spec's leading
        same-surface run (`pageArchitecture.backgroundSequence[0..1]`: `dark`, `dark`), and they read
        as one surface; the hero's `-56px` overlap and Sobre's 56px top radius are the only thing
        between them.

        This has to be a container rather than a marker on the two shells. The pointer light is one
        `fixed` wash that follows the pointer in viewport coordinates, and this element is what
        declares where it may paint. During the handoff the hero scales to 0.96 and lifts `-40px`
        while Sobre rises from `60vh` below, so a band of body background opens between their painted
        boxes — measured 461px at `scrollY 600`, 101px at 750 — and that band is the same
        `--background`, which is exactly why the pair reads as one surface. A marker on the shells
        would leave the band outside the field and the light would blink in it; the container's
        *layout* box stays contiguous (layout boxes are not transformed), so the pointer's target is
        inside the field at every point of the crossing.

        The other five shells stay outside it: the pair ends where the surface changes.
      */}
      <div data-light-pair>
        <Section index={1}>
          <Hero profile={profile} socialLinks={socialLinks} />
        </Section>
        <Section index={2}>
          <About avatarUrl={profile.avatarUrl} />
        </Section>
      </div>
      <Section index={3}>
        <Skills skillCategories={skills} />
      </Section>
      <Section index={4}>
        <Projects projects={projects} />
      </Section>
      <Section index={5}>
        <Experience experiences={experiences} />
      </Section>
      <Section index={6}>
        <Contact email={profile.email} socialLinks={socialLinks} />
      </Section>
      <Section index={7}>
        <Footer />
      </Section>
    </>
  )
}
