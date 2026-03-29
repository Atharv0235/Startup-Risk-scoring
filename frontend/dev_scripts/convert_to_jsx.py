import re
import os

html_path = r"c:\Users\Atharv Jain\.gemini\antigravity\brain\657b7e75-d286-45a5-b5c1-74871fdd8945\stitch_landing.html"
out_dir = r"c:\Users\Atharv Jain\Downloads\RedThread-Startups-lifeline-main\RedThread-Startups-lifeline-main\frontend\src\app\landing"
os.makedirs(out_dir, exist_ok=True)

with open(html_path, "r", encoding="utf-8") as f:
    html = f.read()

# Extract body content
body_match = re.search(r'<body[^>]*>(.*?)</body>', html, re.DOTALL | re.IGNORECASE)
if body_match:
    body_content = body_match.group(1)
    
    # Extract style block to separate css file
    style_match = re.search(r'<style>(.*?)</style>', html, re.DOTALL | re.IGNORECASE)
    styles = style_match.group(1) if style_match else ""
    with open(os.path.join(out_dir, "landing.css"), "w", encoding="utf-8") as f:
        f.write(styles)

    # Convert HTML to JSX
    jsx = body_content
    jsx = jsx.replace('class=', 'className=')
    jsx = jsx.replace('for=', 'htmlFor=')
    jsx = jsx.replace('<br>', '<br />')
    jsx = jsx.replace('<hr>', '<hr />')
    jsx = jsx.replace('viewbox=', 'viewBox=')
    jsx = re.sub(r'style="([^"]*?)"', lambda m: 'style={{ ' + ', '.join([f"'{k.strip()}': '{v.strip()}'" for k, v in [pair.split(':', 1) for pair in m.group(1).split(';') if ':' in pair]]) + ' }}', jsx)
    jsx = jsx.replace('<!--', '{/*').replace('-->', '*/}')

    # Final JSX page
    page_content = f""""use client";

import React from "react";
import Script from "next/script";
import Link from "next/link";
import "./landing.css";

export default function LandingPage() {{
    return (
        <div style={{{{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, zIndex: 1000, overflowY: 'auto', backgroundColor: '#0a0c12' }}}} className="dark font-display text-slate-100 mesh-gradient">
            <Script src="https://cdn.tailwindcss.com?plugins=forms,container-queries" strategy="beforeInteractive" />
            <Script id="tailwind-config" strategy="beforeInteractive">
                {{`
                    tailwind.config = {{
                        darkMode: "class",
                        theme: {{
                            extend: {{
                                colors: {{
                                    "primary": "#256af4",
                                    "accent-purple": "#8b5cf6",
                                    "background-light": "#f5f6f8",
                                    "background-dark": "#0a0c12",
                                    "surface-dark": "#161b26",
                                }},
                                fontFamily: {{
                                    "display": ["Inter", "sans-serif"]
                                }},
                                borderRadius: {{
                                    "DEFAULT": "0.5rem",
                                    "lg": "1rem",
                                    "xl": "1.5rem",
                                    "full": "9999px"
                                }},
                            }},
                        }},
                    }}
                `}}
            </Script>
            <style dangerouslySetInnerHTML={{{{__html: `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
@import url('https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=swap');`}}}} />
            
            {{/* Stitch HTML Content */}}
            {jsx}
        </div>
    );
}}
"""
    with open(os.path.join(out_dir, "page.js"), "w", encoding="utf-8") as f:
        f.write(page_content)
    print("Successfully generated React component!")
else:
    print("Could not find body tag!")
