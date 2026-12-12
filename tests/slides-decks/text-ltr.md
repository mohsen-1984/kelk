---
title: Text and spacing
dir: ltr
---

# Text and spacing

A test deck for line spacing, bullets and body placeholders

## A plain list in the body placeholder

- The first point, short
- A second point that runs long enough to wrap onto a second line, so the spacing between lines shows
  - A sub-point under it, with the small square
  - Another sub-point
- A third point with **bold** and *italic* words
- A fourth point, the last one

## A title long enough to wrap onto two lines, to see the title's own line spacing

- One point under a two-line title
- Another point

## A list and a paragraph

The paragraph before the list keeps no bullet, even in the body placeholder.

- Then a bulleted point
- And another

## A table

| Item | Owner | Status |
|---|---|---|
| Line spacing | Text | Never below single |
| Bullets | Text | Wingdings q and § |
| Body placeholder | Layout | Plain bullet slides |

## Code

```python
def line_multiple(lh, font_line):
    # never below single
    return max(1.0, round(lh / font_line, 2))

print(line_multiple(1.45, 1.563))
print(line_multiple(1.3, 1.201))
```

## A quote

> A quote slide: the large mark keeps its place.
>
> — The owner

## Steps

1. **Measure** — the line of the tallest font
2. **Write** — the multiple, never below one
3. **Check** — open the deck in PowerPoint

# Thanks
