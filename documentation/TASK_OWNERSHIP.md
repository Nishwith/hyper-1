# Task ownership

| Responsibility | Owner and write scope |
| --- | --- |
| Preproduction and implementation | Codex 01, only this sample's documentation, src, public assets, and approved local dependency files |
| Original, shared content, schema, generated runtime and repository configuration | Coordinator |
| Visual criticism | Read-only reviewer, attach findings through the coordinator |
| QA and evidence | Assigned QA role, only this sample's tests, QA report and artifacts |
| Release decision | User and coordinator |

Change status in your handoff. List edited paths and required coordinator decisions. Serialize ownership changes before parallel edits. The initial phase starts with content and asset verification, followed by concept, moodboard, storyboard and design system. Design artifacts remain PENDING until review.

## Local production assignment
Coordinator owns art direction, ImageGen concepts, shared visual tokens, chrome, integration, enquiry, source audit and reports. Hero artist owns src/hero/ and documentation/hero/ (layered character, storyboard, hero, intro and motion). Editorial designer owns src/editorial/ and documentation/editorial/ (section preproduction, then section implementation after hero review). QA engineer owns tests/, artifacts/ and documentation/qa/ (browser and evidence). Independent critic has read-only scope at http://127.0.0.1:5174/ and returns findings to coordinator. No writes to packaged shared data, generated server, original or Sample 02.
