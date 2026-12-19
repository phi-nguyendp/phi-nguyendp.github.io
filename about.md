---
layout: page
title: About
eyebrow: "Xin chào, I’m Phi"
description: "Software engineer working on Kubernetes, virtual machines, and the Linux systems underneath them."
permalink: /about/
---

I’m **Nguyễn Đình Phi**, a Software Engineer on the engineering infrastructure /
platform team at Shopee in Singapore.

My work is the VM platform: Go Kubernetes controllers, a custom containerd
runtime for virtual machines, VM lifecycle, and QEMU/KVM virtualization on
bare-metal Kubernetes. I also help with production issues that cross virtual
machines, Kubernetes, Linux, and networking.

Before Shopee, I worked on embedded and systems software at ASM Pacific
Technology, Compex Systems, and Toshiba Software Development Vietnam. That path
is why this blog moves between device drivers and platform engineering: I like
knowing what the abstraction is standing on.

## What I write about

- **Linux kernel internals** — character devices, interrupts, GPIO, VFS, and memory.
- **Virtualization** — KVM, QEMU, virtio, and building a small VMM in Rust.
- **Kubernetes platform work** — controllers, runtimes, scheduling, and storage for VM workloads.
- **Systems debugging** — following a production problem across service, host, kernel, and device boundaries.

## Selected writing

{% assign vmm = site.posts | where: 'slug', 'virtual-machine-monitor-kvm' | first %}
{% assign sparse = site.posts | where: 'slug', 'sparse-memory-model' | first %}
{% assign vfs = site.posts | where: 'slug', 'virtual-file-system' | first %}

- [Virtual Machine Monitor with KVM]({{ vmm.url | relative_url }}) — building a VMM with raw KVM ioctls.
- [Sparse Memory Model]({{ sparse.url | relative_url }}) — how Linux represents physical memory.
- [Virtual File System]({{ vfs.url | relative_url }}) — the layer between system calls and filesystems.

## Elsewhere

- GitHub: [@phi-nguyendp](https://github.com/phi-nguyendp)
- Email: [phind.uet@gmail.com](mailto:phind.uet@gmail.com)
- Facebook: [HopeVnn](https://www.facebook.com/HopeVnn)
- Instagram: [@rio094](https://www.instagram.com/rio094/)

> The older photo gallery from the previous About page will return here with
> optimized, responsive images instead of multi-megabyte originals.
