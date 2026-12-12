# Interior spreads for The Creative Playground

## Art direction

The fronts of a studio publication stage the work. The inside pages explain how it came together. Ink rules, a cut-paper shape and a cobalt pencil recur at different scales. A single serif italic word gives the eye a softer landing amid the grotesk headlines.

See [the section studies](SECTION_STUDIES.svg). The studies are original compositions produced for this sample. Type covers are designed for navigation and carry only the source title, date and format.

| Section | Takeaway and composition | Narrow layout |
| --- | --- | --- |
| Manifesto, #about | Original “sameness” headline as an oversized pull quote. A short blue pencil stroke underlines the key word. Source agency description follows. | Reduce headline scale and wrap naturally. Keep the full quote in reading order. |
| Services, #services | A paper service index. A single graphic of a studio pencil, drawn at a steep angle, introduces six full titles with their published descriptions. | Title and drawing form a compact masthead above the numbered list. |
| Portfolio, #feed | Dark filing cabinet spread with a single oversized type cover and a nine-item archive. The selected project title and date inhabit the cover. The actual reel or post opens on Instagram. | Place the cover before the archive. Every link remains available. Use native buttons for stepping through covers. |
| Brands and reach, #brands | Set the published brand names as a continuous typeset list, attributed to Akhil's photography. Four factual metrics have generous space in a ruled strip. | Wrap names intact. Reflow the strip to two columns. |
| Founders, #founders | Two photographed profiles on a warm paper spread. The complete original portraits and biographies carry the feature. Offset portrait heights on wide displays. | Linearize portraits, headings, roles and biographies. |
| Process, #process | Four actual process steps along a ruled sequence. An orange optical eye travels between stations once with natural scrolling. | Rotate the sequence to run vertically. Keep each name adjacent to its description. |
| Enquiry, #enquire | A cobalt closing poster with a hand-built arrow, creative headline and the existing enquiry action. | Wrap at phrase boundaries. Keep the button above artwork where needed. |

## Interaction and rendering

- The work archive opens sourced public destinations. Hover or keyboard focus previews a project. Touch and keyboard users can move between covers with previous and next controls. Dates are formatted in UTC to preserve the source publication day.
- The process sequence links scroll distance to its optical marker. Every step is always readable. A single underline draws in below the manifesto's focal word. Reduced motion uses finished static marks.
- Portraits use the packaged originals with explicit dimensions, lazy loading, asynchronous decoding and an upper-middle focal point. Text labels carry the trusted names. Portfolio links show source content at its authorised destination.
- Set the text measure to 42–62 characters for paragraph copy, with 16–19px body, 24–42px row headings and fluid display headings. Use a 44px minimum interactive footprint. Reflow at content-driven breakpoints and preserve focus outlines.
- All substantive service names, descriptions, project metadata, brand names, metrics and founder details resolve from the sample's packaged JSON. The manifesto headline comes from the original home source. Section headings, numbering and art are editorial treatments.

## Handoff

The section implementation exports a single default component from `src/editorial/Editorial.tsx`. The coordinator mounts it below the completed hero. Local selectors are scoped to the editorial wrapper. The wrapper contains sections only, preserving the page's single main landmark.
