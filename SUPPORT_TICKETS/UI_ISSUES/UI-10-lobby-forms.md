# UI-10: Fix Lobby Form Behaviour and Layout

**Priority:** Low | **Source:** Audit, 2026-12-28

## Files affected

| File                           | Problem                                                                                   |
| ------------------------------ | ----------------------------------------------------------------------------------------- |
| `components/RoomFormPanel.vue` | No `<form>` element; inputs are not full width; password uses a text input (lines 83-117) |
| `nuxt.config.ts`               | No page title or `lang`                                                                   |

Enter does not submit, inputs are narrow and cut off, and pages have no title.

---

## Current situation

- Submitting relies on a button click, because there is no form on the page.
- Inputs use about a fifth of the panel, and the password placeholder is cut off.
- The password is shown in plain text.
- `document.title` and `<html lang>` are empty on every page checked.

## Proposed fix

- Wrap the fields in a form with a submit handler.
- Make inputs full width in a narrower panel.
- Use a password input with a show/hide control.
- Set a default title, a per-page title and `lang="en"`.

---

## Acceptance criteria

- [x] Enter submits the create and join forms.
- [x] No placeholder is cut off at 375px or 1280px.
- [x] Every page has a title and the document has a language.

## Issue Status

Closed
