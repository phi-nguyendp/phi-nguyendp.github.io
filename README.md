# Oni Ranger

Personal blog of Nguyễn Đình Phi: notes on the Linux kernel, virtualization,
Kubernetes, and systems software.

Live site: <https://phi-nguyendp.github.io/>

## Local development

```sh
bundle install
bundle exec jekyll serve
```

Then open <http://localhost:4000/>.

## Writing

Posts live in `_posts/` and use this front matter:

```yaml
---
title: "Post title"
description: "One-sentence summary used on cards, search, and social previews."
category: Virtualization
tags: [Linux, KVM, Rust]
lang: vi
featured: false
---

Vietnamese is the default: omit `lang`, or set `lang: vi`. For an English
article, write the same kind of Markdown file in `_posts/` and set `lang: en`.
English articles are hidden until a reader turns on the EN toggle in the header.
To pair translations of the same article, give both files the same
`translation_key`.
```

Keep the existing category and filename slug when editing an old post so its
URL and Utterances comment thread do not change.
