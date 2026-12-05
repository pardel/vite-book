---
title: Welcome to the line
---

<div class="nh-hero">
<div class="nh-hero-text">
<p class="nh-hero-eyebrow">A course in 33 short sessions</p>
<p class="nh-hero-title">The Northern Heights Line</p>
<p class="nh-hero-tag">Learn Vite, Vitest and Vite+ by reopening a railway, and by reviewing the code its assistant writes.</p>
</div>
<img src="/hero.svg" alt="A blue train crossing a brick viaduct above the rooftops of north London at dawn, with Alexandra Palace and its mast on the hill beyond">
</div>

The **Northern Heights Line** climbed out of Finsbury Park, through Stroud Green and Crouch End to Highgate, and on across the hills of north London to Muswell Hill and Alexandra Palace. Steam trains worked it for over eighty years. In the 1930s it was to become part of the Underground, but the war stopped the work, and the last passenger train ran in 1954. The track became a footpath, the Parkland Walk.

In this story, a trust of volunteers has spent eleven years putting the track back, and the line reopens to passengers in the spring.

The trust has a general manager, Edie Marsh, a retired signalman called Wilf who knows every rule in the book, and two hundred volunteers. It has never had a web engineer. You are the first.

There is a lot to build: departure boards for six stations, a website with the timetable and fares, a ticket office, a handbook for the volunteers, and the tools to test all of it before a single passenger sees it. You will build it with **Vite** and the tools around it.

You will not be working alone.

::: porter
Good morning. I am PORTER, the Passenger Operations, Rostering, Timetables and Enquiries Robot. I have read every manual this railway has printed since 1867, and a great deal about JavaScript. I have taken the liberty of setting up the website while you were travelling. It builds without errors.
:::

PORTER is quick, polite and tireless. It learned from an enormous archive, and the archive is not all recent. Its code always builds. It is not always right, and it is often written for tools as they were three or four years ago. Your name goes on every change PORTER makes, so you will learn to read its work the way Wilf reads a signalling diagram: line by line, asking what each part actually does.

## What you will learn

The course has two goals, and treats them as one skill.

1. **Use Vite and its tools with understanding.** Not just `npm create vite` and hope: what the dev server does with each request, what the build does differently, why a test runner shares a config with a bundler, and what Vite+ adds on top. You will know where to look when something breaks.
2. **Judge tooling code you did not write.** Build configs, plugins and test suites are where generated code is most often outdated or subtly wrong, because the tools change faster than anything trained on them. Every chapter ends with a patch from PORTER that builds, looks reasonable, and is wrong in a way the chapter has just equipped you to see.

The course assumes you can program, and that you have written some JavaScript or TypeScript and some HTML. It does not assume you have configured a build tool before. Where it helps, a box compares Vite's way with tools you may have used: **webpack**, **Create React App**, **Jest**, **ESLint and Prettier**, and Rust's **Cargo**.

## How a session works

Each chapter is a stop on the line, built for one sitting of 30 to 45 minutes.

| Step | Where | What you do |
|---|---|---|
| Briefing | this book | Short sections that explain one idea at a time, with real commands and real output. |
| Checkpoints | this book | Quick questions. Predict what Vite will do before you are told. |
| Exercises | your editor | Three small tasks in the course repository: a function, a config, a page. `npm run check` runs real Vite builds and dev servers against your work. |
| Patch review | both | Click the line that is wrong in PORTER's patch here, then fix it in the repository. |
| Audit | both | Every so often, a whole project from PORTER with several flaws and no hints about where. |
| Logbook | this book | A short list of what to look for when reviewing code like this. |

The exercises are checked by **Vitest**, the test runner you will learn in Part 3. Until then, think of it as Wilf's signal box: it shows a red lamp until your work is right, then a green one.

## Your progress

<RouteMap compact />

Checkpoints and reviews you complete are remembered by this browser. Exercise progress lives in the repository: an exercise is done when `npm run check` says it is green. Tick it here too, and the map fills in.

[My progress](/progress) shows it all, with the days you have been learning and where to carry on. To take your progress to another computer, turn on sync or save a backup in [Settings](/settings).

## Where to start

Go to [Setup](/setup). It takes about five minutes. Then [Chapter 1](/part1/ch01-first-light) switches the departure boards on.

The full [timetable](/timetable) lists every chapter and what PORTER gets wrong in each. All seven parts are written.
