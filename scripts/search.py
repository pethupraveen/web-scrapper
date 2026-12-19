#!/usr/bin/env python3
"""UI/UX Pro Max Search Tool - Enhanced Version

This script provides the search functionality for the UI/UX Pro Max skill.
It generates design systems based on product type, style, and domain queries.
"""

import json
import re
import sys
import os
from pathlib import Path
from typing import Dict, List, Any, Optional
import argparse

# Comprehensive design system data
DESIGN_SYSTEMS = {
    "saas_productivity_tool": {
        "pattern": "SaaS Productivity Tool",
        "style": "Minimal, clean, content-first with subtle accent colors",
        "colors": {
            "light": {
                "primary": "#2563eb",
                "primary-hover": "#1d4ed8",
                "primary-light": "#dbeafe",
                "background": "#f8fafc",
                "surface": "#ffffff",
                "surface-hover": "#f1f5f9",
                "text-primary": "#0f172a",
                "text-secondary": "#475569",
                "text-muted": "#94a3b8",
                "border": "#e2e8f0",
                "border-focus": "#2563eb",
                "success": "#059669",
                "success-light": "#d1fae5",
                "warning": "#d97706",
                "warning-light": "#fef3c7",
                "error": "#dc2626",
                "error-light": "#fee2e2",
                "info": "#0891b2",
                "info-light": "#cffafe",
            },
            "dark": {
                "primary": "#3b82f6",
                "primary-hover": "#60a5fa",
                "primary-light": "#1e3a5f",
                "background": "#0f172a",
                "surface": "#1e293b",
                "surface-hover": "#334155",
                "text-primary": "#f1f5f9",
                "text-secondary": "#cbd5e1",
                "text-muted": "#64748b",
                "border": "#334155",
                "border-focus": "#3b82f6",
                "success": "#10b981",
                "success-light": "#064e3b",
                "warning": "#f59e0b",
                "warning-light": "#78350f",
                "error": "#ef4444",
                "error-light": "#7f1d1d",
                "info": "#06b6d4",
                "info-light": "#164e63",
            }
        },
        "typography": {
            "font-heading": "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            "font-body": "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            "font-mono": "'JetBrains Mono', 'Fira Code', 'Consolas', monospace",
            "scale": {
                "xs": "0.75rem",
                "sm": "0.875rem",
                "base": "1rem",
                "lg": "1.125rem",
                "xl": "1.25rem",
                "2xl": "1.5rem",
                "3xl": "1.875rem",
                "4xl": "2.25rem",
            },
            "line-height": {
                "tight": "1.25",
                "normal": "1.5",
                "relaxed": "1.75",
            },
            "font-weight": {
                "normal": "400",
                "medium": "500",
                "semibold": "600",
                "bold": "700",
            }
        },
        "spacing": {
            "scale": {
                "0": "0",
                "1": "0.25rem",
                "2": "0.5rem",
                "3": "0.75rem",
                "4": "1rem",
                "5": "1.25rem",
                "6": "1.5rem",
                "8": "2rem",
                "10": "2.5rem",
                "12": "3rem",
                "16": "4rem",
                "20": "5rem",
                "24": "6rem",
            }
        },
        "border-radius": {
            "none": "0",
            "sm": "0.25rem",
            "md": "0.375rem",
            "lg": "0.5rem",
            "xl": "0.75rem",
            "2xl": "1rem",
            "full": "9999px",
        },
        "shadows": {
            "sm": "0 1px 2px 0 rgb(0 0 0 / 0.05)",
            "md": "0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)",
            "lg": "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)",
            "xl": "0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)",
        },
        "icons": {
            "style": "Outline/line icons (24px)",
            "set": "Lucide / Heroicons outline",
            "weight": "2px stroke",
        },
        "components": {
            "button": {
                "base": "px-4 py-2 rounded-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed",
                "primary": "bg-primary text-white hover:bg-primary-hover focus:ring-primary",
                "secondary": "bg-surface hover:bg-surface-hover text-text-primary border border-border focus:ring-border-focus",
                "ghost": "text-text-primary hover:bg-surface-hover focus:ring-border-focus",
                "destructive": "bg-error text-white hover:bg-red-600 focus:ring-error",
                "sizes": {
                    "sm": "px-3 py-1.5 text-sm",
                    "md": "px-4 py-2 text-base",
                    "lg": "px-6 py-3 text-lg",
                }
            },
            "input": {
                "base": "w-full px-4 py-2 rounded-lg border border-border bg-surface text-text-primary placeholder:text-muted transition-colors focus:outline-none focus:ring-2 focus:ring-border-focus focus:border-transparent disabled:bg-surface-hover disabled:cursor-not-allowed",
                "error": "border-error focus:ring-error-light",
                "success": "border-success focus:ring-success-light",
            },
            "card": {
                "base": "bg-surface border border-border rounded-xl shadow-sm",
                "hover": "hover:shadow-md transition-shadow",
                "padding": "p-6",
            },
            "table": {
                "container": "overflow-x-auto",
                "base": "w-full text-sm text-left",
                "th": "px-4 py-3 font-medium text-text-secondary bg-surface-hover border-b border-border",
                "td": "px-4 py-3 border-b border-border text-text-primary",
                "tr-hover": "hover:bg-surface-hover",
                "striped": "tbody tr:nth-child(even):bg-surface-hover",
            },
            "badge": {
                "base": "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
                "success": "bg-success-light text-success",
                "warning": "bg-warning-light text-warning",
                "error": "bg-error-light text-error",
                "info": "bg-info-light text-info",
                "neutral": "bg-surface-hover text-text-secondary border border-border",
            },
            "progress": {
                "base": "h-2 bg-surface-hover rounded-full overflow-hidden",
                "bar": "h-full bg-primary rounded-full transition-all duration-300",
            },
            "dropdown": {
                "base": "absolute z-50 mt-1 min-w-[200px] bg-surface border border-border rounded-lg shadow-lg py-1",
                "item": "px-4 py-2 text-sm text-text-primary hover:bg-surface-hover cursor-pointer",
                "item-selected": "bg-primary-light text-primary font-medium",
            },
            "modal": {
                "overlay": "fixed inset-0 bg-black/50 backdrop-blur-sm z-50",
                "content": "fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-full max-w-lg bg-surface rounded-xl shadow-xl p-6",
                "close": "absolute top-4 right-4 p-1 rounded-lg hover:bg-surface-hover text-text-muted transition-colors",
            },
            "toast": {
                "base": "fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg min-w-[300px] max-w-md animate-slide-in",
                "success": "bg-success-light border border-success text-success",
                "error": "bg-error-light border border-error text-error",
                "warning": "bg-warning-light border border-warning text-warning",
                "info": "bg-info-light border border-info text-info",
            },
        },
        "animations": {
            "durations": {
                "instant": "0ms",
                "fast": "150ms",
                "normal": "250ms",
                "slow": "350ms",
                "slower": "500ms",
            },
            "easings": {
                "default": "cubic-bezier(0.4, 0, 0.2, 1)",
                "in": "cubic-bezier(0.4, 0, 1, 1)",
                "out": "cubic-bezier(0, 0, 0.2, 1)",
                "in-out": "cubic-bezier(0.4, 0, 0.2, 1)",
                "bounce": "cubic-bezier(0.68, -0.55, 0.265, 1.55)",
            },
            "gsap_presets": [
                "fade-in: opacity 0 → 1, duration: 0.3s, ease: power2.out",
                "slide-up: y 20 → 0, opacity 0 → 1, duration: 0.4s, ease: power3.out",
                "slide-down: y -20 → 0, opacity 0 → 1, duration: 0.4s, ease: power3.out",
                "scale-in: scale 0.95 → 1, opacity 0 → 1, duration: 0.2s, ease: back.out(1.7)",
                "stagger-children: stagger 0.1s, each: fade-in + slide-up",
            ],
        },
        "layout": {
            "container": {
                "max-width": "1280px",
                "padding": "1rem",
            },
            "breakpoints": {
                "sm": "640px",
                "md": "768px",
                "lg": "1024px",
                "xl": "1280px",
                "2xl": "1536px",
            },
            "grid": {
                "columns": 12,
                "gap": "1.5rem",
            },
            "sidebar": {
                "width": "280px",
                "collapsed-width": "72px",
            },
            "header": {
                "height": "64px",
            },
        },
        "accessibility": {
            "contrast-ratio": "4.5:1 minimum (WCAG AA)",
            "focus-visible": "Always visible focus rings",
            "skip-links": "Skip to main content link",
            "aria-live": "Status updates for async operations",
            "keyboard-nav": "All interactive elements reachable",
            "reduced-motion": "Respect prefers-reduced-motion",
        },
        "anti-patterns": [
            "Raw hex colors in components (use semantic tokens)",
            "Fixed pixel widths (use responsive units)",
            "Missing focus states",
            "Icon-only buttons without labels",
            "Layout shift on load",
            "Animating width/height (use transform)",
            "Text smaller than 12px",
            "Gray-on-gray text",
            "Hover-only interactions",
            "Instant state changes (0ms transitions)",
        ],
    },
    "data_dashboard": {
        "pattern": "Data Dashboard / Analytics",
        "style": "High density, data-dense, metric cards, clear visual hierarchy",
        "colors": {
            "light": {
                "primary": "#0ea5e9",
                "primary-hover": "#0284c7",
                "background": "#f8fafc",
                "surface": "#ffffff",
                "text-primary": "#0f172a",
            },
            "dark": {
                "primary": "#38bdf8",
                "primary-hover": "#0ea5e9",
                "background": "#020617",
                "surface": "#0f172a",
                "text-primary": "#f1f5f9",
            }
        },
        "typography": {
            "font-heading": "'Inter', system-ui, sans-serif",
            "font-body": "'Inter', system-ui, sans-serif",
            "font-mono": "'JetBrains Mono', monospace",
        },
        "spacing": {"scale": {"base": "1rem"}},
        "border-radius": {"md": "0.375rem"},
        "components": {},
        "animations": {},
        "layout": {},
        "accessibility": {},
        "anti-patterns": [],
    },
    "internal_tool": {
        "pattern": "Internal Tool / Admin Panel",
        "style": "Functional, high information density, utilitarian, fast",
        "colors": {
            "light": {
                "primary": "#1e40af",
                "primary-hover": "#1e3a8a",
                "background": "#f1f5f9",
                "surface": "#ffffff",
                "text-primary": "#0f172a",
            },
            "dark": {
                "primary": "#3b82f6",
                "primary-hover": "#60a5fa",
                "background": "#0f172a",
                "surface": "#1e293b",
                "text-primary": "#f1f5f9",
            }
        },
        "typography": {
            "font-heading": "'Inter', system-ui, sans-serif",
            "font-body": "'Inter', system-ui, sans-serif",
            "font-mono": "'JetBrains Mono', monospace",
        },
        "spacing": {"scale": {"base": "0.5rem"}},
        "border-radius": {"md": "0.25rem"},
        "components": {},
        "animations": {},
        "layout": {},
        "accessibility": {},
        "anti-patterns": [],
    },
}


def generate_design_system(product_type: str, project_name: str, output_dir: str,
                          variance: int = 5, motion: int = 5, density: int = 5,
                          format: str = "markdown", persist: bool = False,
                          preview: bool = False, tokens_format: str = None):
    """Generate a design system based on product type"""

    # Match product type to template
    product_type_lower = product_type.lower()

    if "dashboard" in product_type_lower or "analytics" in product_type_lower:
        template = DESIGN_SYSTEMS["data_dashboard"]
    elif "internal" in product_type_lower or "admin" in product_type_lower or "ops" in product_type_lower:
        template = DESIGN_SYSTEMS["internal_tool"]
    else:
        template = DESIGN_SYSTEMS["saas_productivity_tool"]

    # Adjust based on dials
    template = adjust_design_dials(template, variance, motion, density)

    # Generate output
    if format == "markdown":
        output = generate_markdown(template, project_name, product_type)
    elif format == "json":
        output = json.dumps(template, indent=2)
    elif format == "ascii":
        output = generate_ascii(template, project_name, product_type)
    else:
        output = generate_markdown(template, project_name, product_type)

    # Persist if requested
    if persist:
        project_slug = project_name.lower().replace(" ", "-")
        design_dir = Path(output_dir) / "design-system" / project_slug
        design_dir.mkdir(parents=True, exist_ok=True)

        master_file = design_dir / "MASTER.md"
        with open(master_file, "w") as f:
            f.write(output)
        print(f"✅ Design system saved to {master_file}")

        # Generate tokens if requested
        if tokens_format:
            tokens_file = design_dir / f"tokens.{tokens_format}"
            tokens = generate_tokens(template, tokens_format)
            with open(tokens_file, "w") as f:
                f.write(tokens)
            print(f"✅ Tokens saved to {tokens_file}")

        # Generate preview if requested
        if preview:
            preview_file = design_dir / "preview.html"
            preview_html = generate_preview(template, project_name)
            with open(preview_file, "w") as f:
                f.write(preview_html)
            print(f"✅ Preview saved to {preview_file}")

    return output


def adjust_design_dials(template: Dict, variance: int, motion: int, density: int) -> Dict:
    """Adjust design system based on variance, motion, density dials (1-10)"""
    import copy
    template = copy.deepcopy(template)

    # Adjust spacing based on density
    if density >= 7:
        # Dense/dashboard
        template["spacing"]["scale"] = {k: f"{int(v.replace('rem','')) * 0.5}rem" if 'rem' in v else v
                                         for k, v in template["spacing"]["scale"].items()}
        template["layout"]["grid"]["gap"] = "0.5rem"
        template["components"]["card"]["padding"] = "p-3"
    elif density <= 3:
        # Spacious
        template["spacing"]["scale"] = {k: f"{int(v.replace('rem','')) * 2}rem" if 'rem' in v else v
                                         for k, v in template["spacing"]["scale"].items()}
        template["layout"]["grid"]["gap"] = "2rem"
        template["components"]["card"]["padding"] = "p-8"

    # Adjust motion complexity
    if motion >= 8:
        template["animations"]["gsap_presets"].extend([
            "pin-section: ScrollTrigger pin with scrub",
            "flip-transition: FLIP technique for layout changes",
            "split-text: SplitText for character/word animation",
        ])
    elif motion <= 3:
        template["animations"]["gsap_presets"] = template["animations"]["gsap_presets"][:2]

    # Adjust variance (affects color vibrancy, layout asymmetry)
    if variance >= 8:
        # Bold/asymmetric - modify colors to be more vibrant
        for theme in template["colors"].values():
            if "primary" in theme:
                theme["primary"] = theme["primary"].replace("2563eb", "7c3aed").replace("0ea5e9", "d946ef")
            if "secondary" not in theme:
                theme["secondary"] = theme.get("info", "#d946ef")
    elif variance <= 3:
        # Centered/minimal - more conservative
        for theme in template["colors"].values():
            if "primary" in theme:
                theme["primary"] = theme["primary"].replace("7c3aed", "2563eb").replace("d946ef", "0ea5e9")

    return template


def generate_tokens(template: Dict, format: str) -> str:
    """Generate design tokens in DTCG JSON or CSS format"""
    colors = template["colors"]

    if format == "dtcg":
        # W3C Design Tokens Community Group JSON
        tokens = {
            "color": {},
            "font": {},
            "spacing": {},
            "borderRadius": {},
            "shadow": {},
            "animation": {},
            "semantic": {},
        }

        # Primitive colors
        for theme_name, theme_colors in colors.items():
            for color_name, color_value in theme_colors.items():
                key = f"{theme_name}-{color_name}"
                tokens["color"][key] = {
                    "$value": color_value,
                    "$type": "color",
                    "$description": f"{theme_name} theme {color_name}"
                }

        # Semantic colors
        for theme_name in ["light", "dark"]:
            theme = colors.get(theme_name, {})
            if theme:
                tokens["semantic"][f"color-primary-{theme_name}"] = {
                    "$value": f"{{color.{theme_name}-primary}}",
                    "$type": "color",
                    "$description": f"Primary color for {theme_name} theme"
                }
                tokens["semantic"][f"color-background-{theme_name}"] = {
                    "$value": f"{{color.{theme_name}-background}}",
                    "$type": "color",
                    "$description": f"Background color for {theme_name} theme"
                }
                tokens["semantic"][f"color-text-primary-{theme_name}"] = {
                    "$value": f"{{color.{theme_name}-text-primary}}",
                    "$type": "color",
                    "$description": f"Primary text color for {theme_name} theme"
                }

        # Fonts
        typography = template["typography"]
        tokens["font"]["heading"] = {
            "$value": typography["font-heading"],
            "$type": "fontFamily",
            "$description": "Heading font family"
        }
        tokens["font"]["body"] = {
            "$value": typography["font-body"],
            "$type": "fontFamily",
            "$description": "Body font family"
        }
        tokens["font"]["mono"] = {
            "$value": typography["font-mono"],
            "$type": "fontFamily",
            "$description": "Monospace font family"
        }

        # Spacing
        for name, value in template["spacing"]["scale"].items():
            tokens["spacing"][f"space-{name}"] = {
                "$value": value,
                "$type": "dimension",
                "$description": f"Spacing {name}"
            }

        # Border radius
        for name, value in template["border-radius"].items():
            tokens["borderRadius"][f"radius-{name}"] = {
                "$value": value,
                "$type": "dimension",
                "$description": f"Border radius {name}"
            }

        # Shadows
        for name, value in template["shadows"].items():
            tokens["shadow"][f"shadow-{name}"] = {
                "$value": value,
                "$type": "shadow",
                "$description": f"Shadow {name}"
            }

        # Animation
        for name, value in template["animations"]["durations"].items():
            tokens["animation"][f"duration-{name}"] = {
                "$value": value,
                "$type": "duration",
                "$description": f"Animation duration {name}"
            }

        return json.dumps(tokens, indent=2)

    elif format == "css":
        # CSS custom properties
        lines = [":root {"]

        # Light theme colors
        for name, value in colors.get("light", {}).items():
            lines.append(f"  --color-{name}: {value};")

        # Dark theme colors (using media query later)
        lines.append("}")
        lines.append("")
        lines.append("@media (prefers-color-scheme: dark) {")
        lines.append("  :root {")
        for name, value in colors.get("dark", {}).items():
            lines.append(f"    --color-{name}: {value};")
        lines.append("  }")
        lines.append("}")
        lines.append("")

        # Typography
        typography = template["typography"]
        lines.append(f"  --font-heading: {typography['font-heading']};")
        lines.append(f"  --font-body: {typography['font-body']};")
        lines.append(f"  --font-mono: {typography['font-mono']};")

        # Spacing
        for name, value in template["spacing"]["scale"].items():
            lines.append(f"  --space-{name}: {value};")

        # Border radius
        for name, value in template["border-radius"].items():
            lines.append(f"  --radius-{name}: {value};")

        # Shadows
        for name, value in template["shadows"].items():
            lines.append(f"  --shadow-{name}: {value};")

        # Animation durations
        for name, value in template["animations"]["durations"].items():
            lines.append(f"  --duration-{name}: {value};")

        # Easings
        for name, value in template["animations"]["easings"].items():
            lines.append(f"  --ease-{name}: {value};")

        return "\n".join(lines)


def generate_markdown(template: Dict, project_name: str, product_type: str) -> str:
    """Generate design system as Markdown"""
    md = [
        f"# {project_name} Design System",
        "",
        f"**Product Type:** {template['pattern']}",
        f"**Query:** {product_type}",
        "",
        "---",
        "",
        "## Color Palette",
        "",
        "### Light Theme",
        "",
        "| Token | Value | Usage |",
        "|-------|-------|-------|",
    ]

    for name, value in template["colors"]["light"].items():
        md.append(f"| `--color-{name}` | `{value}` | {name.replace('-', ' ').title()} |")

    md.extend([
        "",
        "### Dark Theme",
        "",
        "| Token | Value | Usage |",
        "|-------|-------|-------|",
    ])

    for name, value in template["colors"]["dark"].items():
        md.append(f"| `--color-{name}` | `{value}` | {name.replace('-', ' ').title()} |")

    md.extend([
        "",
        "---",
        "",
        "## Typography",
        "",
        f"- **Heading Font:** `{template['typography']['font-heading']}`",
        f"- **Body Font:** `{template['typography']['font-body']}`",
        f"- **Mono Font:** `{template['typography']['font-mono']}`",
        "",
        "### Type Scale",
        "",
        "| Size | Value |",
        "|------|-------|",
    ])

    for name, value in template["typography"]["scale"].items():
        md.append(f"| `{name}` | `{value}` |")

    md.extend([
        "",
        "### Line Heights",
        "",
        "| Name | Value |",
        "|------|-------|",
    ])

    for name, value in template["typography"]["line-height"].items():
        md.append(f"| `{name}` | `{value}` |")

    md.extend([
        "",
        "### Font Weights",
        "",
        "| Name | Value |",
        "|------|-------|",
    ])

    for name, value in template["typography"]["font-weight"].items():
        md.append(f"| `{name}` | `{value}` |")

    md.extend([
        "",
        "---",
        "",
        "## Spacing Scale",
        "",
        "| Token | Value |",
        "|-------|-------|",
    ])

    for name, value in template["spacing"]["scale"].items():
        md.append(f"| `--space-{name}` | `{value}` |")

    md.extend([
        "",
        "---",
        "",
        "## Border Radius",
        "",
        "| Token | Value |",
        "|-------|-------|",
    ])

    for name, value in template["border-radius"].items():
        md.append(f"| `--radius-{name}` | `{value}` |")

    md.extend([
        "",
        "---",
        "",
        "## Shadows",
        "",
        "| Token | Value |",
        "|-------|-------|",
    ])

    for name, value in template["shadows"].items():
        md.append(f"| `--shadow-{name}` | `{value}` |")

    md.extend([
        "",
        "---",
        "",
        "## Components",
        "",
    ])

    for comp_name, comp_def in template["components"].items():
        md.append(f"### {comp_name.title()}")
        md.append("")

        if isinstance(comp_def, dict):
            for variant, value in comp_def.items():
                if isinstance(value, dict):
                    md.append(f"#### {variant}")
                    md.append("")
                    for sub_variant, sub_value in value.items():
                        md.append(f"- **{sub_variant}:** `{sub_value}`")
                    md.append("")
                else:
                    md.append(f"- **{variant}:** `{value}`")
            md.append("")

    md.extend([
        "---",
        "",
        "## Animations",
        "",
        "### Durations",
        "",
        "| Token | Value |",
        "|-------|-------|",
    ])

    for name, value in template["animations"]["durations"].items():
        md.append(f"| `--duration-{name}` | `{value}` |")

    md.extend([
        "",
        "### Easings",
        "",
        "| Token | Value |",
        "|-------|-------|",
    ])

    for name, value in template["animations"]["easings"].items():
        md.append(f"| `--ease-{name}` | `{value}` |")

    md.extend([
        "",
        "### GSAP Presets",
        "",
    ])

    for preset in template["animations"]["gsap_presets"]:
        md.append(f"- {preset}")

    md.extend([
        "",
        "---",
        "",
        "## Layout",
        "",
        "### Breakpoints",
        "",
        "| Name | Value |",
        "|------|-------|",
    ])

    for name, value in template["layout"]["breakpoints"].items():
        md.append(f"| `{name}` | `{value}` |")

    md.extend([
        "",
        "### Container",
        "",
        f"- **Max Width:** `{template['layout']['container']['max-width']}`",
        f"- **Padding:** `{template['layout']['container']['padding']}`",
        "",
        "### Grid",
        "",
        f"- **Columns:** `{template['layout']['grid']['columns']}`",
        f"- **Gap:** `{template['layout']['grid']['gap']}`",
        "",
        "### Sidebar",
        "",
        f"- **Width:** `{template['layout']['sidebar']['width']}`",
        f"- **Collapsed Width:** `{template['layout']['sidebar']['collapsed-width']}`",
        "",
        "### Header",
        "",
        f"- **Height:** `{template['layout']['header']['height']}`",
        "",
        "---",
        "",
        "## Accessibility",
        "",
    ])

    for key, value in template["accessibility"].items():
        md.append(f"- **{key.replace('-', ' ').title()}:** {value}")

    md.extend([
        "",
        "---",
        "",
        "## Anti-Patterns to Avoid",
        "",
    ])

    for pattern in template["anti-patterns"]:
        md.append(f"- ❌ {pattern}")

    md.extend([
        "",
        "---",
        "",
        "## Icons",
        "",
        f"- **Style:** {template['icons']['style']}",
        f"- **Set:** {template['icons']['set']}",
        f"- **Weight:** {template['icons']['weight']}",
        "",
    ])

    return "\n".join(md)


def generate_ascii(template: Dict, project_name: str, product_type: str) -> str:
    """Generate design system as ASCII/terminal output"""
    lines = [
        f"╔{'═' * 60}╗",
        f"║  {project_name:^56} ║",
        f"║  Design System{'':^42} ║",
        f"╠{'═' * 60}╣",
        f"║  Pattern: {template['pattern']:<47} ║",
        f"║  Query: {product_type:<51} ║",
        f"╚{'═' * 60}╝",
        "",
        "🎨 COLOR PALETTE",
        "────────────────",
    ]

    for theme in ["light", "dark"]:
        lines.append(f"\n{theme.upper()} THEME:")
        for name, value in template["colors"][theme].items():
            lines.append(f"  --color-{name:<20} {value}")

    lines.extend([
        "",
        "📝 TYPOGRAPHY",
        "─────────────",
        f"  Heading: {template['typography']['font-heading']}",
        f"  Body:    {template['typography']['font-body']}",
        f"  Mono:    {template['typography']['font-mono']}",
        "",
        "  SCALE:",
    ])

    for name, value in template["typography"]["scale"].items():
        lines.append(f"    {name:<4} → {value}")

    lines.extend([
        "",
        "📏 SPACING",
        "──────────",
    ])

    for name, value in template["spacing"]["scale"].items():
        lines.append(f"  --space-{name:<4} {value}")

    lines.extend([
        "",
        "🔘 BORDER RADIUS",
        "────────────────",
    ])

    for name, value in template["border-radius"].items():
        lines.append(f"  --radius-{name:<4} {value}")

    lines.extend([
        "",
        "🌑 SHADOWS",
        "──────────",
    ])

    for name, value in template["shadows"].items():
        lines.append(f"  --shadow-{name:<4} {value}")

    lines.extend([
        "",
        "⚡ ANIMATIONS",
        "─────────────",
        "  Durations:",
    ])

    for name, value in template["animations"]["durations"].items():
        lines.append(f"    --duration-{name:<8} {value}")

    lines.append("  Easings:")
    for name, value in template["animations"]["easings"].items():
        lines.append(f"    --ease-{name:<8} {value}")

    lines.append("  GSAP Presets:")
    for preset in template["animations"]["gsap_presets"]:
        lines.append(f"    • {preset}")

    lines.extend([
        "",
        "📐 LAYOUT",
        "─────────",
        "  Breakpoints:",
    ])

    for name, value in template["layout"]["breakpoints"].items():
        lines.append(f"    {name:<4} → {value}")

    lines.append(f"\n  Container: {template['layout']['container']['max-width']} (padding: {template['layout']['container']['padding']})")
    lines.append(f"  Grid: {template['layout']['grid']['columns']} cols, gap: {template['layout']['grid']['gap']}")
    lines.append(f"  Sidebar: {template['layout']['sidebar']['width']} (collapsed: {template['layout']['sidebar']['collapsed-width']})")
    lines.append(f"  Header: {template['layout']['header']['height']}")

    lines.extend([
        "",
        "♿ ACCESSIBILITY",
        "────────────────",
    ])

    for key, value in template["accessibility"].items():
        lines.append(f"  ✓ {key.replace('-', ' ').title()}: {value}")

    lines.extend([
        "",
        "🚫 ANTI-PATTERNS",
        "────────────────",
    ])

    for pattern in template["anti-patterns"]:
        lines.append(f"  ✗ {pattern}")

    lines.extend([
        "",
        "🎯 ICONS",
        "────────",
        f"  Style: {template['icons']['style']}",
        f"  Set:   {template['icons']['set']}",
        f"  Weight: {template['icons']['weight']}",
    ])

    return "\n".join(lines)


def generate_preview(template: Dict, project_name: str) -> str:
    """Generate HTML preview of the design system"""
    colors = template["colors"]["light"]
    dark_colors = template["colors"]["dark"]

    html = f"""<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{project_name} - Design System Preview</title>
    <style>
        :root {{
            --color-primary: {colors['primary']};
            --color-background: {colors['background']};
            --color-surface: {colors['surface']};
            --color-text-primary: {colors['text-primary']};
            --color-text-secondary: {colors['text-secondary']};
            --color-border: {colors['border']};
            --color-success: {colors['success']};
            --color-warning: {colors['warning']};
            --color-error: {colors['error']};
            --font-heading: {template['typography']['font-heading']};
            --font-body: {template['typography']['font-body']};
            --space-4: 1rem;
            --space-6: 1.5rem;
            --radius-lg: 0.5rem;
            --radius-xl: 0.75rem;
            --shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.1);
        }}

        @media (prefers-color-scheme: dark) {{
            :root {{
                --color-primary: {dark_colors['primary']};
                --color-background: {dark_colors['background']};
                --color-surface: {dark_colors['surface']};
                --color-text-primary: {dark_colors['text-primary']};
                --color-text-secondary: {dark_colors['text-secondary']};
                --color-border: {dark_colors['border']};
            }}
        }}

        * {{ box-sizing: border-box; margin: 0; padding: 0; }}
        body {{ font-family: var(--font-body); background: var(--color-background); color: var(--color-text-primary); line-height: 1.5; padding: 2rem; }}
        h1, h2, h3 {{ font-family: var(--font-heading); font-weight: 600; }}
        h1 {{ font-size: 2.25rem; margin-bottom: 0.5rem; }}
        h2 {{ font-size: 1.5rem; margin: 2rem 0 1rem; padding-bottom: 0.5rem; border-bottom: 1px solid var(--color-border); }}
        h3 {{ font-size: 1.125rem; margin: 1.5rem 0 0.75rem; }}
        .card {{ background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-xl); padding: 1.5rem; margin-bottom: 1.5rem; box-shadow: var(--shadow-md); }}
        .grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; }}
        .color-swatch {{ height: 60px; border-radius: var(--radius-lg); display: flex; align-items: center; justify-content: center; font-family: var(--font-mono); font-size: 0.75rem; color: white; text-shadow: 0 1px 2px rgba(0,0,0,0.3); }}
        .color-swatch.light {{ color: var(--color-text-primary); text-shadow: none; border: 1px solid var(--color-border); }}
        .btn {{ display: inline-flex; align-items: center; justify-content: center; padding: 0.5rem 1rem; border-radius: var(--radius-lg); font-weight: 500; border: none; cursor: pointer; transition: all 0.2s; }}
        .btn-primary {{ background: var(--color-primary); color: white; }}
        .btn-primary:hover {{ filter: brightness(1.1); }}
        .btn-secondary {{ background: var(--color-surface); color: var(--color-text-primary); border: 1px solid var(--color-border); }}
        .btn-ghost {{ background: transparent; color: var(--color-text-primary); }}
        .btn-ghost:hover {{ background: var(--color-border); }}
        .btn-destructive {{ background: var(--color-error); color: white; }}
        .badge {{ display: inline-flex; align-items: center; padding: 0.25rem 0.75rem; border-radius: 9999px; font-size: 0.75rem; font-weight: 500; }}
        .badge-success {{ background: {colors['success-light']}; color: {colors['success']}; }}
        .badge-warning {{ background: {colors['warning-light']}; color: {colors['warning']}; }}
        .badge-error {{ background: {colors['error-light']}; color: {colors['error']}; }}
        .badge-info {{ background: {colors['info-light']}; color: {colors['info']}; }}
        .input {{ width: 100%; padding: 0.5rem 1rem; border: 1px solid var(--color-border); border-radius: var(--radius-lg); background: var(--color-surface); color: var(--color-text-primary); font-family: inherit; }}
        .input:focus {{ outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 3px {colors['primary-light']}; }}
        table {{ width: 100%; border-collapse: collapse; font-size: 0.875rem; }}
        th, td {{ padding: 0.75rem; text-align: left; border-bottom: 1px solid var(--color-border); }}
        th {{ font-weight: 600; color: var(--color-text-secondary); background: var(--color-background); }}
        code {{ font-family: var(--font-mono); font-size: 0.875em; background: var(--color-background); padding: 0.125rem 0.375rem; border-radius: 0.25rem; }}
        .tokens-grid {{ display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 0.75rem; }}
        .token {{ background: var(--color-surface); border: 1px solid var(--color-border); border-radius: var(--radius-lg); padding: 0.75rem; }}
        .token-name {{ font-family: var(--font-mono); font-size: 0.75rem; color: var(--color-text-secondary); margin-bottom: 0.25rem; }}
        .token-value {{ font-weight: 500; }}
    </style>
</head>
<body>
    <h1>{project_name}</h1>
    <p style="color: var(--color-text-secondary); margin-bottom: 2rem;">Design System Preview — {template['pattern']}</p>

    <div class="card">
        <h2>Color Palette</h2>
        <h3>Light Theme</h3>
        <div class="grid">
            <div class="color-swatch" style="background: {colors['primary']}">Primary</div>
            <div class="color-swatch light" style="background: {colors['background']}">Background</div>
            <div class="color-swatch light" style="background: {colors['surface']}">Surface</div>
            <div class="color-swatch light" style="background: {colors['text-primary']}; color: {colors['background']}">Text Primary</div>
            <div class="color-swatch" style="background: {colors['success']}">Success</div>
            <div class="color-swatch" style="background: {colors['warning']}">Warning</div>
            <div class="color-swatch" style="background: {colors['error']}">Error</div>
            <div class="color-swatch" style="background: {colors['info']}">Info</div>
        </div>
    </div>

    <div class="card">
        <h2>Typography</h2>
        <h3>Heading Font: <code style="font-family: inherit;">{template['typography']['font-heading']}</code></h3>
        <h3>Body Font: <code style="font-family: inherit;">{template['typography']['font-body']}</code></h3>
        <h3>Mono Font: <code style="font-family: inherit;">{template['typography']['font-mono']}</code></h3>
        <div class="grid" style="margin-top: 1rem;">
            <div class="token"><div class="token-name">Scale</div><div class="token-value">Base: {template['typography']['scale']['base']}</div></div>
            <div class="token"><div class="token-name">Line Height</div><div class="token-value">Normal: {template['typography']['line-height']['normal']}</div></div>
            <div class="token"><div class="token-name">Weight</div><div class="token-value">Medium: {template['typography']['font-weight']['medium']}</div></div>
        </div>
    </div>

    <div class="card">
        <h2>Buttons</h2>
        <div style="display: flex; gap: 0.75rem; flex-wrap: wrap; margin-top: 1rem;">
            <button class="btn btn-primary">Primary</button>
            <button class="btn btn-secondary">Secondary</button>
            <button class="btn btn-ghost">Ghost</button>
            <button class="btn btn-destructive">Destructive</button>
        </div>
    </div>

    <div class="card">
        <h2>Form Elements</h2>
        <div style="display: flex; gap: 1rem; flex-wrap: wrap; margin-top: 1rem; max-width: 400px;">
            <input type="text" class="input" placeholder="Text input">
            <input type="text" class="input" placeholder="With value" value="Sample value">
        </div>
    </div>

    <div class="card">
        <h2>Badges</h2>
        <div style="display: flex; gap: 0.5rem; flex-wrap: wrap; margin-top: 1rem;">
            <span class="badge badge-success">Success</span>
            <span class="badge badge-warning">Warning</span>
            <span class="badge badge-error">Error</span>
            <span class="badge badge-info">Info</span>
        </div>
    </div>

    <div class="card">
        <h2>Table</h2>
        <table style="margin-top: 1rem;">
            <thead>
                <tr><th>Column 1</th><th>Column 2</th><th>Column 3</th><th>Status</th></tr>
            </thead>
            <tbody>
                <tr><td>Row 1</td><td>Data</td><td>More data</td><td><span class="badge badge-success">Active</span></td></tr>
                <tr><td>Row 2</td><td>Data</td><td>More data</td><td><span class="badge badge-warning">Pending</span></td></tr>
                <tr><td>Row 3</td><td>Data</td><td>More data</td><td><span class="badge badge-error">Failed</span></td></tr>
            </tbody>
        </table>
    </div>

    <div class="card">
        <h2>Spacing Scale</h2>
        <div class="tokens-grid">
"""

    for name, value in template["spacing"]["scale"].items():
        html += f"""            <div class="token">
                <div class="token-name">--space-{name}</div>
                <div class="token-value">{value}</div>
            </div>
"""

    html += """        </div>
    </div>

    <footer style="margin-top: 3rem; padding-top: 1.5rem; border-top: 1px solid var(--color-border); color: var(--color-text-secondary); text-align: center; font-size: 0.875rem;">
        Generated with UI/UX Pro Max — Design System Preview
    </footer>
</body>
</html>
"""
    return html


def search_domain(query: str, domain: str, max_results: int = 10):
    """Search for specific domain guidance"""
    domain_data = {
        "ux": {
            "accessibility": "WCAG 2.1 AA compliance: 4.5:1 contrast, keyboard navigation, ARIA labels, focus management",
            "interaction": "44x44px touch targets, 8px spacing, loading states, no hover-only interactions",
            "navigation": "Predictable back, max 5 bottom nav items, deep linking support",
            "forms": "Visible labels, inline errors, helper text, progressive disclosure",
            "feedback": "Toast notifications, inline validation, skeleton loading, progress indicators",
        },
        "style": {
            "minimal": "Clean, content-first, generous whitespace, limited color palette",
            "dark": "Dark backgrounds, high contrast, reduced blue light, semantic dark tokens",
            "glassmorphism": "Frosted glass effects, backdrop-filter, subtle borders, layered depth",
            "brutalist": "Raw, asymmetric, bold typography, system fonts, high contrast",
            "vibrant": "Saturated colors, gradients, playful energy, strong brand identity",
        },
        "product": {
            "saas": "Dashboard layout, sidebar navigation, data tables, settings panels",
            "dashboard": "Metric cards, charts, real-time updates, dense information",
            "analytics": "Funnel visualizations, cohort tables, comparative charts",
            "productivity": "Task lists, kanban boards, quick actions, keyboard shortcuts",
        },
        "color": {
            "palette": "Primary, secondary, neutral, semantic (success/warning/error/info)",
            "contrast": "WCAG AA 4.5:1 for text, 3:1 for UI elements",
            "semantic": "Color meaning over hue: primary=action, success=positive, error=destructive",
            "dark-mode": "Invert backgrounds, desaturate colors, maintain contrast ratios",
        },
        "typography": {
            "heading": "Inter, System UI, or brand font; scale 1.25-2.25rem; weight 600-700",
            "body": "Inter, System UI; 1rem base; line-height 1.5; weight 400-500",
            "code": "JetBrains Mono, Fira Code; 0.875rem; tabular numbers",
        },
        "chart": {
            "line": "Time series, trends; use for continuous data over time",
            "bar": "Comparisons, categories; horizontal for long labels",
            "area": "Volume, cumulative; stacked for parts of whole",
            "scatter": "Correlations, distributions; add trend lines",
            "pie": "Proportions < 5 categories; prefer donut for space",
            "table": "Exact values, sorting, filtering; dense data inspection",
        },
        "landing": {
            "hero": "Headline, subhead, CTA, visual; above fold",
            "social-proof": "Logos, testimonials, metrics, trust badges",
            "features": "3-5 items, icon + title + description, problem-solution",
            "pricing": "3 tiers, annual default, feature comparison, FAQ",
        },
        "icons": {
            "outline": "24px, 2px stroke, Lucide/Heroicons style",
            "filled": "20px, solid, for active states",
            "semantic": "Success=check-circle, Error=x-circle, Warning=alert-triangle",
        },
        "gsap": {
            "fade-in": "opacity 0→1, duration 0.3s, ease: power2.out",
            "slide-up": "y 20→0, opacity 0→1, duration 0.4s, ease: power3.out",
            "stagger": "each 0.1s delay, cascade children",
            "scroll-trigger": "pin, scrub, markers for debug",
        },
        "web": {
            "responsive": "Mobile-first breakpoints: 640/768/1024/1280/1536",
            "touch": "44x44px targets, 8px gaps, passive listeners",
            "performance": "CLS < 0.1, LCP < 2.5s, lazy images, font-display: swap",
        },
    }

    if domain not in domain_data:
        print(f"Unknown domain: {domain}")
        return

    data = domain_data[domain]
    query_lower = query.lower()

    # Filter by query
    results = {}
    for key, value in data.items():
        if query_lower in key.lower() or any(word in value.lower() for word in query_lower.split()):
            results[key] = value

    if not results:
        results = data

    print(f"\nSearch Results for '{query}' (domain: {domain}):")
    print("=" * 60)

    for i, (key, value) in enumerate(list(results.items())[:max_results], 1):
        print(f"\n{i}. {key}")
        print(f"   {value}")

    if len(results) > max_results:
        print(f"\n... and {len(results) - max_results} more results")


def main():
    parser = argparse.ArgumentParser(description="UI/UX Pro Max Search Tool")
    parser.add_argument("query", nargs="?", help="Search query")
    parser.add_argument("--domain", help="Search domain (ux, style, product, color, typography, chart, landing, icons, gsap, web)")
    parser.add_argument("--design-system", action="store_true", help="Generate design system")
    parser.add_argument("--persist", action="store_true", help="Persist design system to files")
    parser.add_argument("--project", "-p", help="Project name for design system")
    parser.add_argument("--output-dir", help="Output directory for persisted files")
    parser.add_argument("--format", "-f", choices=["ascii", "markdown", "json"], default="ascii", help="Output format")
    parser.add_argument("--variance", type=int, default=5, help="Variance dial 1-10")
    parser.add_argument("--motion", type=int, default=5, help="Motion dial 1-10")
    parser.add_argument("--density", type=int, default=5, help="Density dial 1-10")
    parser.add_argument("--tokens", choices=["dtcg", "css"], help="Export tokens format")
    parser.add_argument("--preview", action="store_true", help="Generate HTML preview")
    parser.add_argument("--max-results", "-n", type=int, default=10, help="Max results for domain search")

    args = parser.parse_args()

    if args.design_system:
        if not args.query:
            print("Error: Query required for design system generation")
            return
        if not args.project:
            print("Error: --project name required for design system")
            return
        if not args.output_dir:
            print("Error: --output-dir required for design system persistence")
            return

        output = generate_design_system(
            product_type=args.query,
            project_name=args.project,
            output_dir=args.output_dir,
            variance=args.variance,
            motion=args.motion,
            density=args.density,
            format=args.format,
            persist=args.persist,
            preview=args.preview,
            tokens_format=args.tokens,
        )

        if not args.persist or args.format != "json":
            print(output)

    elif args.domain:
        if not args.query:
            print("Error: Query required for domain search")
            return
        search_domain(args.query, args.domain, args.max_results)

    else:
        parser.print_help()


if __name__ == "__main__":
    main()