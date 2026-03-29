import re
import os
import sys

html_path = sys.argv[1]
out_dir = sys.argv[2]
page_name = sys.argv[3]

with open(html_path, "r", encoding="utf-8") as f:
    html = f.read()

# Extract script for tailwind config
script_match = re.search(r'<script id="tailwind-config">(.*?)</script>', html, re.DOTALL | re.IGNORECASE)
tailwind_config_script = script_match.group(1).strip() if script_match else ""

# Extract style block
style_match = re.search(r'<style>(.*?)</style>', html, re.DOTALL | re.IGNORECASE)
styles = style_match.group(1) if style_match else ""

# Extract body content
body_match = re.search(r'<body[^>]*>(.*?)</body>', html, re.DOTALL | re.IGNORECASE)
if body_match:
    jsx = body_match.group(1)
    
    # JSX Replacements
    jsx = jsx.replace('class=', 'className=')
    jsx = jsx.replace('for=', 'htmlFor=')
    jsx = jsx.replace('<br>', '<br />')
    jsx = jsx.replace('<hr>', '<hr />')
    jsx = jsx.replace('viewbox=', 'viewBox=')
    jsx = jsx.replace('preserveaspectratio=', 'preserveAspectRatio=')
    jsx = jsx.replace('stop-color=', 'stopColor=')
    jsx = jsx.replace('stop-opacity=', 'stopOpacity=')
    jsx = jsx.replace('stroke-width=', 'strokeWidth=')
    jsx = jsx.replace('lineargradient', 'linearGradient')
    jsx = jsx.replace('clip-path=', 'clipPath=')
    jsx = jsx.replace('<!--', '{/*').replace('-->', '*/}')
    
    # Convert style attributes: style="width: 35%" -> style={{ width: '35%' }}
    def style_replacer(m):
        styles = []
        for pair in m.group(1).split(';'):
            if ':' in pair:
                k, v = pair.split(':', 1)
                k = k.strip()
                v = v.strip()
                # camelCase basic keys like flex-direction
                if '-' in k:
                    parts = k.split('-')
                    k = parts[0] + ''.join(p.capitalize() for p in parts[1:])
                
                # Replace single quotes with double quotes in the value to avoid JSX syntax errors
                safe_v = v.replace("'", '"')
                styles.append(f"'{k}': '{safe_v}'")
        return 'style={{ ' + ', '.join(styles) + ' }}'
    jsx = re.sub(r'style="([^"]*?)"', style_replacer, jsx)

    # Empty image tags self closing
    jsx = re.sub(r'<img(.*?)(?<!/)>', r'<img\1/>', jsx)

    # Convert SVG self closing tags (just in case)
    jsx = re.sub(r'<path([^>]*?)(?<!/)>.*?</path>', r'<path\1/>', jsx)

    page_content = f""""use client";

import React, {{ useEffect }} from "react";
import Script from "next/script";
import Link from "next/link";
import "./dashboard.css";

export default function {page_name}() {{
  useEffect(() => {{
    // Add custom styles
    const style = document.createElement('style');
    style.innerHTML = `{styles}`;
    document.head.appendChild(style);
    
    return () => {{
      document.head.removeChild(style);
    }};
  }}, []);

  return (
    <div className="bg-surface text-on-surface font-body antialiased bg-obsidian-mesh min-h-screen z-[100] relative">
      <Script src="https://cdn.tailwindcss.com?plugins=forms,container-queries" strategy="beforeInteractive" />
      <Script id="tailwind-config" strategy="beforeInteractive">
        {{`{tailwind_config_script}`}}
      </Script>
      {jsx}
    </div>
  );
}}
"""
    with open(os.path.join(out_dir, "page.js"), "w", encoding="utf-8") as f:
        f.write(page_content)
    
    with open(os.path.join(out_dir, "dashboard.css"), "w", encoding="utf-8") as f:
        f.write(styles)
    
    print(f"Successfully migrated {page_name} Dashboard to React!")
else:
    print("Failed to find body tag.")
