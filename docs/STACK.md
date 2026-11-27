# STACK.md — VOLTPOLIS Technical Stack

## 1. Core Principle

**Zero dependencies. Zero debt. Maximum speed.**

VOLTPOLIS is built exclusively on **Phaser 3 (CDN)** and **Vanilla JavaScript**. No additional libraries, no package managers, no build steps, no outdated dependencies. The entire game runs directly in the browser from static files.

---

## 2. Engine: Phaser 3 via CDN

### 2.1 CDN Source

Phaser 3 is loaded from **jsDelivr** (or Cloudflare cdnjs) as a single script tag. No `npm install`, no bundler, no node_modules.

```html
<script src="https://cdn.jsdelivr.net/npm/phaser@3.86.0/dist/phaser.min.js"></script>