---
version: alpha
name: Apple Minimal
description: A restrained, editorial light-mode system with precise typography, sparse color, and almost no elevation.
colors:
  primary: "#1D1D1F"
  secondary: "#6E6E73"
  tertiary: "#0066CC"
  neutral: "#F5F5F7"
  surface: "#FFFFFF"
  on-surface: "#1D1D1F"
  error: "#D92D20"
  border: "#E5E7EB"
typography:
  headline-display:
    fontFamily: SF Pro Display
    fontSize: 48px
    fontWeight: 700
    lineHeight: 58px
    letterSpacing: 0px
  headline-lg:
    fontFamily: SF Pro Display
    fontSize: 39px
    fontWeight: 600
    lineHeight: 48px
    letterSpacing: -0.144px
  headline-md:
    fontFamily: SF Pro Text
    fontSize: 32px
    fontWeight: 400
    lineHeight: 38px
    letterSpacing: -0.12px
  headline-sm:
    fontFamily: SF Pro Text
    fontSize: 26px
    fontWeight: 400
    lineHeight: 31px
    letterSpacing: 0px
  body-xl:
    fontFamily: SF Pro Display
    fontSize: 21px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0.231px
  body-lg:
    fontFamily: SF Pro Text
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: SF Pro Text
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-sm:
    fontFamily: SF Pro Text
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: SF Pro Text
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  label-md:
    fontFamily: SF Pro Text
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-sm:
    fontFamily: SF Pro Text
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.01em
  nav-md:
    fontFamily: SF Pro Text
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  quote-md:
    fontFamily: SF Pro Display
    fontSize: 21px
    fontWeight: 400
    lineHeight: 32px
    letterSpacing: 0.231px
rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 12px
  xl: 16px
  full: 9999px
spacing:
  xs: 4px
  sm: 14px
  md: 20px
  lg: 24px
  xl: 38px
  gutter: 24px
  section: 64px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "40px"
  button-secondary:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "40px"
  button-secondary-border:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.sm}"
    padding: "8px 16px"
    height: "40px"
  button-link:
    backgroundColor: "transparent"
    textColor: "{colors.primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: "0px"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    rounded: "{rounded.md}"
    padding: "16px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
    typography: "{typography.body-md}"
    rounded: "{rounded.sm}"
    padding: "10px 12px"
  chip:
    backgroundColor: "{colors.neutral}"
    textColor: "{colors.on-surface}"
    typography: "{typography.label-sm}"
    rounded: "{rounded.full}"
    padding: "6px 12px"
  nav-item:
    backgroundColor: "transparent"
    textColor: "{colors.secondary}"
    typography: "{typography.nav-md}"
    padding: "0px"
---

# Apple Minimal

## Overview
This system is calm, premium, and highly editorial, with a strong preference for whitespace and visual restraint. The tone feels professional and refined rather than playful, using a simple hierarchy that lets photography and typography carry the page. Layouts are spacious and centered, with minimal ornamentation and very little visual noise.

## Colors
- **Primary (#1D1D1F):** The main ink color for headlines, body text, and primary actions. It reads as near-black without feeling harsh, which supports the brand’s quiet, premium tone.
- **Secondary (#6E6E73):** A softer gray for navigation, metadata, and supporting text. It reduces emphasis without losing legibility.
- **Tertiary (#0066CC):** A clear system blue reserved for links and interactive emphasis. It is the only strong accent and should remain sparing.
- **Neutral (#F5F5F7):** A pale background tint that can be used for subtle section breaks or muted panels. It keeps the interface light and airy.
- **Surface (#FFFFFF):** The default page and card surface. Most content sits directly on white with only light borders for separation.
- **Border (#E5E7EB):** A very light divider color used for cards and structural outlines. It keeps depth minimal and clean.
- **Error (#D92D20):** A reserved semantic red for validation and destructive states. It should appear rarely to preserve the restrained palette.

## Typography
Typography is driven by SF Pro Display for larger display moments and SF Pro Text for most interface and content use. Headings are bold or semibold at large sizes, with subtle negative tracking on larger display styles to maintain a polished Apple feel. Body copy uses comfortable line heights and a slightly open rhythm, while labels and navigation remain regular-weight and understated. Uppercase styling is not a defining convention here; clarity, size, and spacing do the work instead.

## Layout
The layout is centered and fixed-feeling, with a broad visual column and generous outer whitespace. Content typically uses a vertical stack with clear separation between nav, headline, hero media, and caption blocks, supported by a simple spacing scale of 4px, 14px, 20px, 24px, and 38px. Section padding should feel expansive rather than dense, and cards or utility panels should keep internal padding modest at 16px so the page still reads as airy. Use consistent gutters and keep containers visually calm; the design benefits from breathing room more than rigid grid ornamentation.

## Elevation & Depth
This is a mostly flat system. Hierarchy comes from scale, contrast, thin borders, and whitespace rather than shadows or layered surfaces. Cards use a 1px border in Border (#E5E7EB) and white fill instead of drop shadows, which preserves the crisp, editorial look. If depth is needed, prefer tonal separation or subtle borders over elevation effects.

## Shapes
The shape language is soft and minimal. Small 4px radii are used for interactive controls, while cards can move to 8px for gentle containment. Full pills are appropriate for chips or badges, but most components should avoid large rounding so the interface keeps its precise, architectural feel.

## Components
Buttons are restrained and text-led. `button-primary` uses Primary (#1D1D1F) with white text, 8px 16px padding, 40px height, and 4px radius; it should be the dominant action style. `button-secondary` and `button-secondary-border` are visually light, with transparent backgrounds and either no border or a 1px dark border; they should feel present but secondary. `button-link` is a plain underlined text action with zero padding and no chrome, used for inline navigation and low-emphasis actions.

Cards should use the `card` token: white background, 1px border, 8px radius, and 16px padding. Keep card content clean, with minimal internal decoration and no shadow. Inputs should be quiet and practical, with white fill, 4px radius, and medium-body typography; focus states should rely on border or color change rather than heavy effects. Chips should be pill-shaped and muted, using Neutral (#F5F5F7) with small text and generous horizontal padding. Navigation items should remain text-only, lightweight, and low-contrast until active. Links should default to the tertiary blue when semantic emphasis is required, but avoid overusing color across the interface.

## Do's and Don'ts
- Do keep layouts centered, spacious, and visually quiet.
- Do use SF Pro Display for display sizes and SF Pro Text for UI and body copy.
- Do favor borders and whitespace over shadows or layered elevation.
- Do reserve blue for links and the most important interactive cues.
- Don't introduce colorful secondary palettes or decorative gradients.
- Don't use large corner radii on core controls or cards.
- Don't make buttons overly heavy, tall, or visually dominant.
- Don't crowd content; the system depends on generous breathing room.