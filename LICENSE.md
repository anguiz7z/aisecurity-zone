# License

This repository contains two different kinds of material, licensed differently.

## The book content

Everything under `src/content/docs/` - every chapter, the incident board, the
glossary, the reference library, and every other page of prose - is licensed under
the **Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International
license (CC BY-NC-SA 4.0)**.

Full legal text: https://creativecommons.org/licenses/by-nc-sa/4.0/legalcode

In short, and this summary does not replace the license text:

- **Attribution** - credit "Iaroslav Mezin, The AI Security Playbook
  (aisecurity.zone)" and link back to the source page.
- **NonCommercial** - no commercial use of the content without a separate
  agreement with the author. Contact through
  [iaroslavmezin.com](https://iaroslavmezin.com) for commercial licensing.
- **ShareAlike** - if you remix, transform, or build upon the content, you must
  distribute your contribution under this same license.

This is deliberately one step stricter than a plain "Attribution-NonCommercial"
license: once a page has multiple contributors, ShareAlike is what keeps someone
from forking a chapter, adding a paragraph, and republishing the result under
different, more restrictive terms.

**Quoted or reproduced external material is not covered by this license.** Where a
chapter quotes a CVE record, a spec, a vendor advisory, or another author's work,
that material remains under whichever license or terms its own source carries -
this repository's license only covers the surrounding original text.

## The site and tooling

Everything else - the Astro/Starlight site code, the build scripts under
`scripts/`, the theme, and every component - is licensed under the **MIT
License**.

```
MIT License

Copyright (c) 2026 Iaroslav Mezin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Contributions

Contributions are accepted on an **inbound = outbound** basis: a contribution to
the book content is licensed under CC BY-NC-SA 4.0, and a contribution to the site
code or tooling is licensed under MIT, the same terms as the material it changes.
Contributors keep the copyright in their own work.

Every commit must carry a `Signed-off-by` line certifying the
[Developer Certificate of Origin 1.1](https://developercertificate.org/) - that you
wrote the contribution or otherwise have the right to submit it under these terms.
See [CONTRIBUTING.md](CONTRIBUTING.md#sign-off-developer-certificate-of-origin).

A separate commercial license from the author covers only the text the author
wrote. Contributed text is available under CC BY-NC-SA 4.0 alone unless its
contributor agrees otherwise.

## Why ShareAlike, unlike HackTricks

HackTricks (the model for this project's contribution structure) uses plain
**CC BY-NC 4.0** with no ShareAlike clause. This project adds ShareAlike on
purpose, for the reason above: it keeps community-improved chapters open.
