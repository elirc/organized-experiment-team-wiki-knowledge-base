# How To Study This Codebase

Recommended study loop:
1. Read the project goals and major decisions first
2. Read the file reading order before diving into implementation files
3. Study one feature slice at a time
4. Compare architecture docs against actual code placement
5. Review build journal entries to see why structure changed over time

Questions to ask while studying:
- What problem does this module own?
- What logic was intentionally kept out of this file?
- Where is validation enforced?
- Where is authorization enforced?
- What would break if the feature got twice as complex?
