# Linen Press — DESIGN.md

## 1. Atmosphere

Linen Press is the quiet end of editorial. Headlines run in Fraunces 400 with optical sizing, set on a warm bone surface (`#f7f2e8`) that reads closer to uncoated paper than to white. Body sits in Inter at 17px on a 1.65 leading. Chrome is hairlines at 12% ink: no heavy shadows, no decorative borders, no gradients. The single accent is cognac `#a35828`, reserved for active tab underline, focus ring, and chart highlight.

The Latte Factor adaptation uses a deliberate surface hierarchy so the interface does not become monotone: the page stays bone, primary boxes lift to bone-lift, and nested controls return to bone. The discipline is still restraint: serif display plus sans body, one accent on one element, and surfaces that shift by small material changes instead of decoration.

## 2. Palette

### Surfaces

- **Bone** `#f7f2e8` — page background and nested subboxes
- **Bone Lift** `#efe9df` — primary boxes, panels, cards, modals, and secondary button
- **Bone Deep** `#e8ded1` — selected soft states or very subtle status surfaces
- **Hairline** `rgba(29,26,22,0.12)` — dividers and card edges

### Surface Hierarchy

Use this convention consistently:

1. **Page:** `Bone` (`#f7f2e8`)
2. **Primary box:** `Bone Lift` (`#efe9df`)
3. **Nested subbox/control:** `Bone` (`#f7f2e8`)
4. **Selected/soft state:** `Bone Deep` (`#e8ded1`) or `Cognac Soft`

This keeps the layout calm while making grouped content visible. Avoid putting bone-on-bone boxes without a clear border or surface shift.

### Ink

- **Ink** `#1d1a16` — text, headings, primary CTA fill
- **Ink 60** `#6e6760` — secondary text

### Accent

- **Cognac** `#a35828` — active tab underline, focus ring, chart highlight
- **Cognac Text** `#91471f` — small accent copy and text links on lifted surfaces
- **Cognac Soft** `rgba(163,88,40,0.14)` — subtle hover background

## 3. Typography

| Role | Font | Size | Weight | Leading | Tracking |
| --- | --- | --- | --- | --- | --- |
| Hero | Fraunces | 68px | 400 | 1.0 | -0.03em |
| H1 | Fraunces | 44px | 400 | 1.08 | -0.025em |
| H2 | Fraunces | 28px | 500 | 1.2 | -0.015em |
| Body | Inter | 17px | 400 | 1.65 | -0.005em |
| UI | Inter | 13px | 500 | 1.4 | 0 |
| Caption | JetBrains Mono | 11px | 500 | 1.0 | 0.10em uppercase |

Fraunces only at 400 / 500. Anything heavier breaks the quiet voice. Inter handles all UI weight.

Google Fonts:

```html
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
```

## 4. Buttons

### Primary

```css
background: #1d1a16;
color: #f7f2e8;
padding: 11px 22px;
border-radius: 8px;
font-weight: 500;
```

### Secondary

Bone-lift surface, 1px hairline at 10% ink, ink text. Same shape, same padding.

### Outline And Ghost

- Outline: transparent, 1px ink hairline at 18%.
- Ghost: no border, ink-secondary, hover underline.

## 5. Cards

```css
background: #efe9df;
border: 1px solid rgba(29,26,22,0.12);
border-radius: 14px;
box-shadow:
  inset 0 1px 0 rgba(255,255,255,0.34),
  rgba(29,26,22,0.05) 0 1px 2px;
```

Primary boxes use Bone Lift so they stand apart from the page. Nested cards, stat boxes, filter chips, category pills, and list rows can return to Bone to create a second level of hierarchy. The small inset light and 1px shadow are the maximum. Do not add heavy elevation, colorful containers, or decorative borders.

## 6. Charts

- Thin precise bars: 4px wide, 14px gap.
- One bar in cognac, others in 16% ink.
- No gridlines unless the chart becomes unreadable without them.
- Line charts: 1.25px ink with 4% fill, ending in a cognac dot marker.
- Axis labels: JetBrains Mono uppercase 11px.

## 7. Tabs

Underline only. Active = cognac 1.5px underline and ink text. Inactive = ink-secondary, no underline. Hover = cognac-soft background wash.

Do not use pill tabs.

## 8. Spacing

- Base 4px
- Scale: `4, 8, 12, 16, 20, 24, 32, 48, 64, 96`
- Section padding: 96px desktop, 48px mobile

## 9. Do's And Don'ts

### Do

- Use Fraunces 400 for the hero.
- Hold the bone surface `#f7f2e8`.
- Put primary grouped content inside Bone Lift boxes so it does not blend into the page.
- Use Bone subboxes inside Bone Lift panels for metrics, rows, filters, and compact controls.
- Reserve cognac for active state, focus, and chart highlight.
- Keep chrome to hairlines.

### Don't

- Use Fraunces bold or italic in the hero.
- Add a second accent.
- Use pill tabs.
- Leave important content floating on the page with no surface contrast.
- Stack Bone Lift inside Bone Lift without a clear reason.
- Add card shadows beyond the 1px hairline lift.

## Dependencies

Original system dependency suggestion: `lucide-react`.

For this Angular project, use `@lucide/angular` instead. `lucide-react` is React-specific and should not be installed in the Angular app.
