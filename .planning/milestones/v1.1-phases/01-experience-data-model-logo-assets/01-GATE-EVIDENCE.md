# Phase 1 Gate Evidence — the canonical clean chain

**Phase:** 01-experience-data-model-logo-assets
**Plan:** 01-02
**Captured:** 2026-10-20T03:52:00Z (approximate — the chain ran to completion in one shell group)
**Tree:** `main` at `1e64c92` plus this plan's task 1 commit; this task changes no source file
**Host:** win32 (Git Bash), the project root as cwd

## The chain

The six declared commands, run in this order from a removed `.next`:

```
rm -rf .next
npx tsc --noEmit
npm run lint
npm run build
npx tsc -p tsconfig.probe.json
npm run probe
```

Run as one shell group, so a failing command stops the chain and its status is the chain status:

```bash
{ rm -rf .next && npx tsc --noEmit && npm run lint && npm run build && npx tsc -p tsconfig.probe.json && npm run probe; } > gate.log 2>&1; echo "GATE_EXIT=$?"
```

Exit status: 0

## The two pinned lines

The suite is at 35 probes — the count plan 01-01 left it at, with no probe added or removed:

```
✓ all 35 probes passed
```

The motion budget did not move. This phase touches no path under `src/lib/motion`,
`src/components/motion` or `src/providers/motion-provider.tsx`, so the total is the same 61378
bytes with the same 62 bytes of headroom, `(own files 8)` unchanged:

```
phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)
```

## Last 40 lines of the combined output

```
phase-04-about seam {triggers:1,scrub:"SEAM.scrubS",refresh:0,pin:0} carriers 3 blurCap true darken 0.35 pageSurface 0/0/0/0
about-ok
phase-05-pile constants {BOX_HEIGHT:520,FLOOR_INSET_PX:2,STROKE_PX:2,DRAW_S:1.2,EASE:ui,TRIGGER:"top 82%"} matter {restitution:0.15,friction:0.6,frictionAir:0.02,sleepThreshold:60,gravityY:1} bodies 27 cap 20 sleeping true walls 3 fills ["cream","deep","ink"] merges 1 triggers 1 scales 1 cssVars 19
pile-ok
phase-05-a11y tile {ariaHidden:true,focusable:0,conditionalLogo:true} world {ariaHidden:true,focusable:0} section {h2:1,headingId:true,srOnly:true,groups:1} icons {slugs:22,hasOwn:true} pills {badge:true,group:true,buttons:1,pressed:1,controls:1} dim {dimOpacity:2,dataCategory:true,composite:false} hint {present:false,bounce:false,guards:2} eyebrow {index:02,separator:true,p:true} utilities ["bg-green-deep","bg-primary","bg-primary-foreground","text-eyebrow","text-mono-tiny","text-primary","text-primary-foreground"]
a11y-ok
phase-05-fallback dragSystem {"reducedMotion":"static pile","mobile":"static pile + tap-to-highlight","lowEnd":"static pile","noJs":"static pile via inline styles"} llms {"fill":"cream","x":330,"y":372,"rotation":-14} tiles 27 registry 0 setItem 1 order {"getAt":14689,"impulseAt":14828,"setAt":14874} listeners {"adds":8,"removes":8} clamps 1 predicates 1 stacking {"raised":1,"restored":2} lifecycle {"onScreen":true,"visibilityPair":true,"hiddenPause":true,"belowBoundaryDestroy":true}
pile-fallback-ok
phase-06-a11y headings {"src/components/sections/projects.tsx":1,"src/components/sections/experience.tsx":1,"src/components/sections/contact.tsx":1,"src/components/sections/footer.tsx":0} separators {"src/components/sections/projects.tsx":1,"src/components/sections/experience.tsx":1,"src/components/sections/contact.tsx":1,"src/components/sections/footer.tsx":0} page {"getResume":1,"splitReveal":0,"reveal":0,"directive":0} list {"mapsPayload":1,"mountsEntry":1,"entryAttributes":1,"earlierRoleGuard":1,"earlierRoleRead":1,"nestedUlInsideLi":1} rail {"headingOffset":1744,"timelineOffset":2625,"timelineEnclosesHeading":0,"timelineHeadings":0,"railMarker":1} decorative {"railAndFill":2,"node":1,"imageSlot":1,"arrowIcon":2,"injectionApis":0} focus {"nodeTabIndex":0,"ringTertiary":0,"ringFilesWalked":16} colours {"mutedForegroundCream":0,"mutedForegroundGreen":0,"mutedOnCreamGreen":0,"controls":{"timeline-entry.tsx text-muted-on-cream":8,"experience.tsx text-muted-on-cream":1,"contact.tsx text-tertiary-foreground":3,"footer.tsx text-muted-foreground":2}}
a11y-ok
phase-06-projects cards 4 offsets ["0px","130px","260px","390px"] z [1,2,3,4] variants ["0","1","2","3"] assembled 950<=960 flow 2240 triggers 1 pillCount 3 bareTertiary(section) 1 tertiaryVariant 0
projects-ok
phase-06-timeline nodes 6 split 4/2 rail 2px left 19px top 10px node 16px border 2px scrub 0.6 sample 62 triggers 1 tertiary 3 nodeKeys ["active","past"]
timeline-ok
phase-06-contact email mailto textNode overflowWrap actions 3 (2 social + 1 cv) outline 2 noreferrer 1 footerKeys 3 footerLines 3 backToTop #top duration 1.6 easeUi cubic-bezier(0.33, 1, 0.68, 1) bg-tertiary 0 triggers 0
contact-ok
phase-07-header carriers 6 chrome z-70 widths [92,88,108,138] count 4 anchor offset -56 duration 1.2 ease handoff tabindex 6 anchorsObjectForm true engines 1 indicator rest 0 durationS 0.35 ease cubic-bezier(0.2, 0.8, 0.2, 1) hover {"durationMs":220,"underlineHeightPx":1,"labelLiftPx":-1} query "(hover: hover) and (pointer: fine)" magnetStrength 0.35 magnetScale 1.03 magnetRelease magnetic magnetTargets ["cv-button","contact-actions","project-arrow","back-to-top"] specTargets 4 tertiaryVariantSites 1 dockTertiarySites 1 indicatorInPrerender false
header-ok
phase-07-dock sections 6 nullIndex 1 themes ["cream","dark","green"] morphEase cubic-bezier(0.16, 1, 0.3, 1) morphDuration 380ms themeProps ["backgroundColor","color"] rootMargin "-45% 0px -45%" progressWidth 96 separatorOwn true zUtils 0 triggers 0 observers 1 disconnects 2 scrollListeners 1 tweenKeys ["duration","ease"] hooks 2 chargedHookPaths 0
dock-ok
phase-07-i18n keys 54 cover 54 excluded 7 parity true empty 0 metadataAi true toggleGroup true pressedSites 1 dividerConditional true boundaryLiterals 3 boundaryImports 0 defaultLocale pt-BR
i18n-ok
phase-07-metadata role AI Full-Stack Engineer origin https://matheusousa.dev size 1200x630 type image/png locales 2 default pt-BR xdefault https://matheusousa.dev/pt-BR mirror true facts 6 sinks 1 mounts 3 staticParams true ogExports 3 flexOnly true searchParams 0 remotePatterns 0
metadata-ok
phase-08-cursor states ["default","link","nav","drag","view","media","text"] ringScales [1,1.7,1.3,2.4,3.2,2,0.6] dot 8/1 ring 28/0.14/1.5 fpsFloor 50 sampleMs 1000 glow {"sizePx":520,"offsetPx":-260,"alpha":0.22,"stopPercent":70} labels ["cursor.drag","cursor.view","cursor.open"] blend difference fallback ["dark","green","cream"] z80Owners 1 tracking 0.06em carriers ["drag","media","nav","text","view"] carrierFiles 6
cursor-ok
phase-08-handoff rows 5 hookRows 4 newCount 4 blurCap 6 spanVh 100 fpsFloor 60 trigger {"start":"bottom bottom","end":"+=100%","once":false} ids ["top","sobre","skills","projetos","experiencia","contato"] footerIndex 7 blurQuery "(min-width: 1024px)" clipRows 1 inkRows 1 mechanics {"scaleFrom":1,"scaleTo":0.94,"yFrom":0,"yTo":-48,"blurFrom":0,"blurTo":6,"darkenFrom":0,"darkenTo":0.35,"origin":"center top","scrubS":0.6}
phase-08-handoff-hook configSites 1 timelineHeads 1 hookRows 1 row1Skips 0 createCalls 0 refreshCalls 0 pins 0 toggleActions 0 mediaQueries 1 stickyWrites 1 topWrites 0 removePosition 1 removeTop 1 scrims 1 scrimRemovals 1 unmaskSources 2 descriptorReaches 0 hookRowNumbers [2,3,4,5]
handoff-ok
phase-08-micro ids 16 ledgerRows 16 ledger 11/4/1 owed ["link.underline.reveal","image.unmask","image.hover","skillPill.highlight"] outOfScope ["email.copy"] carriers 4 projectsTriggers 1 skillsTriggers 1 writeSites 1 backgroundUsers 0 underlineEase "cubic-bezier(0.16, 1, 0.3, 1)" dockEase "cubic-bezier(0.16, 1, 0.3, 1)" entranceCss "cubic-bezier(0.16, 1, 0.3, 1)" easeUi "cubic-bezier(0.33, 1, 0.68, 1)" underline {"thicknessPx":1.5,"offsetPx":4,"durationMs":300,"ease":"entrance"} unmask {"clipFrom":"inset(0 0 100% 0)","clipTo":"inset(0)","innerScaleFrom":1.15,"innerScaleTo":1,"wrapperS":0.9,"innerS":1.2} hover {"scaleTo":1.04,"durationS":0.6,"ease":"ui"} highlight {"ringPx":2,"ringColor":"var(--primary)","liftPx":-4,"scaleTo":1.06,"dimOpacity":0.4,"durationS":0.35,"ease":"ui"} tileHover {"labelOpacity":1,"durationS":0.2} magnetTargets ["cv-button","contact-actions","project-arrow","back-to-top"] magnetAttr "data-magnet-target" magnetCarriers {"cv-button":1,"contact-actions":1,"project-arrow":1,"back-to-top":1} cvTopSites ["src/components/magnetic-button.tsx"] magnetMediaQueries 1
micro-ok
phase-08-a11y cursorAria {"customCursor":6,"cursorGlow":1,"total":7,"sites":{"the cursor root":true,"the cursor dot":true,"the cursor ring":true,"the cursor label":true}} decorative {"cursorRootDotRingLabel":7,"glow":1,"handoffScrimSetAttribute":1,"handoffScrimClass":1,"imagePlaceholder":1,"skillsWorld":true,"heroLayerMid":true,"heroLayerCore":true} focus {"ringTertiary":0,"filesWalked":21,"uiRingControl":28,"globalsRingToken":3} muted {"foreground":0,"onCream":0,"controls":{"hero.tsx text-muted-foreground":2,"contact.tsx text-tertiary-foreground":3}} belt {"bareHead":1,"highlightInside":true,"threeCondition":3} width {"overflowXHidden":0,"shellMinWidth":0,"shellClip":0,"nonVisible":0} headings {"pageH1":0,"pageH2":0,"pageDirective":0,"pageSplitReveal":0,"newFileHeadings":0} debug {"slots":{"debug-fps":1,"debug-triggers":1,"debug-bodies":1},"total":4,"phaseNewSlots":0} runnerEntries 1
a11y-ok
phase-08-perf readings 61 present {"R1":true,"R2":true,"R3":true,"R4":true,"R5":true,"R6":true,"R7":true} lcp {"en":1336,"pt-br":1368} cls {"en":0.0063,"pt-br":0.0019} inp {"en":96,"pt-br":96} lcpInstrument "largest-contentful-paint API trace under 4x CPU / slow-4G" lighthouseLcpSimulatedMs 3906.6 handoffMinFrameDeltaMs 16.64 handoffMeanFrameDeltaMs 30.81 worstSeamFps 16.6 handoffInstrument "minimum frame delta across the six seams, throttled (the criterion names ~60fps)" physicsFrameDeltaMs 16.97 thresholds {lcp:2000,cls:0.05,inp:200,handoff:16.666666666666668,physics:22.22222222222222,frame:8} motionDarken 4 reduceDarken 0 hookRows 4 budgetLine "phase-03-budget total 61378 ceiling 61440 headroom 62 (own files 8)" willChangeAtRest 0 runnerEntries 1 fpsFloor 45 dprCap 2 handoffFpsFloor 60
perf-ok
phase-08-fallback systems 8 axes 4 cells 32 ledgerRows 32 audit {"declaresRowShape":true,"declaresAxisUnion":true,"declaredRowKeys":8,"phase3Phase8Clauses":0,"runnerPhase3Entries":1} reduce {cursorSlots:0,docCursor:auto,inlineOpacityZero:0,scopedInline:0,inlineZIndex:7,rail:"none",clip:"none",slotTransform:"none",darken:0,sticky:0} motionOn {darken:4,triggers:19} reduceTriggers 0 mobile {cursorSlots:0} lowEnd {forced:true,cursorSlots:0} noJs {shells:7,stacked:7,docCursor:"auto",darken:0} componentsWalked 104 runnerEntries 1 hookRows 4 newCount 4
fallback-ledger-ok
phase-01-experience companies 6 roles 7 abdou 2023-07-01..2025-09-01 months 27 logos 6 order 7 oldest-first
experience-ok
✓ all 35 probes passed
```

## What this evidence does and does not prove

- It proves the six commands ran in the declared order on a clean build directory and that the
  whole chain exited 0: types, lint, the production build, the probe type gate and the 35-probe
  suite all agree on this tree.
- It proves the suite count and the byte line, because both appear verbatim above and a moved
  value would have been recorded as measured rather than edited to match an expectation.
- It does not prove any rendered behaviour. Phase 3 owns the horizontal timeline, and the
  rendered surface of the vertical entry remains `/gsd-verify-work`'s to read.
