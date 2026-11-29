---
name: slop-check
description: Check a screen and its words for the template look and for filler. Reports at most five changes. Does not edit files. Use as /slop-check Car list.
disable-model-invocation: true
---
Check this screen: $ARGUMENTS

Read the page code and its texts. Use the human-ui and plain-copy skills as the standard. Do not change any file. Report each problem with file and line.

Look and layout:
1. A screen that does not look like the rest of the site.
2. Text that is hard to read on its background.
3. Parts copied from another company's site. Invented testimonials or numbers.
4. A missing loading, error or empty state. A missing label or focus ring. A layout that breaks at 360 px.

Words:
5. Filler words: seamless, robust, powerful, cutting-edge, unlock, elevate, effortless.
6. Buttons named Submit or Click here. Messages such as "Something went wrong" or "No data found".
7. A different name for the same thing on different screens.

Finish with at most five concrete changes.
