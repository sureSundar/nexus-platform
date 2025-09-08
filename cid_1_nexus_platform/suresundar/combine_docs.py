#!/usr/bin/env python3
"""
NEXUS Documentation Combiner
Combines all markdown files in docs/ into a single HTML/PDF document
"""

import os
import glob
import markdown
import pdfkit
from datetime import datetime

def combine_markdown_files():
    # Get all markdown files in docs directory
    docs_dir = "docs"
    md_files = glob.glob(os.path.join(docs_dir, "*.md"))
    
    # Sort files for logical order
    md_files.sort()
    
    print(f"Found {len(md_files)} markdown files to combine")
    
    # HTML template with styling
    html_template = """
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>NEXUS Platform Documentation</title>
        <style>
            body {
                font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
                line-height: 1.6;
                max-width: 1200px;
                margin: 0 auto;
                padding: 20px;
                background: #ffffff;
                color: #333;
            }
            h1 {
                color: #0e639c;
                border-bottom: 3px solid #0e639c;
                padding-bottom: 10px;
                page-break-before: always;
            }
            h2 {
                color: #1177bb;
                border-bottom: 2px solid #1177bb;
                padding-bottom: 8px;
                margin-top: 40px;
            }
            h3 {
                color: #333;
                margin-top: 30px;
            }
            code {
                background: #f4f4f4;
                padding: 2px 6px;
                border-radius: 3px;
                font-family: 'Courier New', monospace;
            }
            pre {
                background: #f8f8f8;
                border: 1px solid #ddd;
                border-radius: 5px;
                padding: 15px;
                overflow-x: auto;
            }
            blockquote {
                border-left: 4px solid #0e639c;
                margin: 20px 0;
                padding: 10px 20px;
                background: #f9f9f9;
            }
            table {
                border-collapse: collapse;
                width: 100%;
                margin: 20px 0;
            }
            th, td {
                border: 1px solid #ddd;
                padding: 12px;
                text-align: left;
            }
            th {
                background: #0e639c;
                color: white;
            }
            .doc-header {
                background: linear-gradient(135deg, #0e639c 0%, #1177bb 100%);
                color: white;
                padding: 30px;
                text-align: center;
                border-radius: 10px;
                margin-bottom: 40px;
            }
            .doc-separator {
                border: none;
                height: 3px;
                background: linear-gradient(to right, #0e639c, #1177bb);
                margin: 40px 0;
                page-break-before: always;
            }
            .file-title {
                background: #f0f8ff;
                padding: 15px;
                border-left: 5px solid #0e639c;
                margin: 30px 0 20px 0;
                border-radius: 5px;
            }
            .toc {
                background: #f9f9f9;
                border: 1px solid #ddd;
                padding: 20px;
                border-radius: 5px;
                margin: 30px 0;
            }
            .toc h2 {
                margin-top: 0;
                color: #0e639c;
            }
            .toc ul {
                list-style-type: none;
                padding-left: 0;
            }
            .toc li {
                margin: 8px 0;
                padding-left: 20px;
            }
            .toc li:before {
                content: "📄 ";
                margin-right: 8px;
            }
        </style>
    </head>
    <body>
        <div class="doc-header">
            <h1>NEXUS Platform</h1>
            <h2>Complete Documentation Suite</h2>
            <p>Navigate, Evaluate, Execute, Unify Ideations Systematically</p>
            <p><strong>Generated on:</strong> {date}</p>
        </div>
        
        <div class="toc">
            <h2>📚 Table of Contents</h2>
            <ul>
                {toc_items}
            </ul>
        </div>
        
        {content}
    </body>
    </html>
    """
    
    combined_content = ""
    toc_items = []
    
    for md_file in md_files:
        filename = os.path.basename(md_file)
        print(f"Processing: {filename}")
        
        # Add to table of contents
        toc_items.append(f"<li><a href=\"#{filename.replace('.md', '')}\">{filename.replace('.md', '').replace('_', ' ')}</a></li>")
        
        # Read markdown content
        with open(md_file, 'r', encoding='utf-8') as f:
            md_content = f.read()
        
        # Add file separator and title
        combined_content += f'<hr class="doc-separator">\n'
        combined_content += f'<div class="file-title" id="{filename.replace(".md", "")}">\n'
        combined_content += f'<h1>📄 {filename.replace(".md", "").replace("_", " ")}</h1>\n'
        combined_content += f'<p><strong>Source:</strong> {filename}</p>\n'
        combined_content += f'</div>\n\n'
        
        # Convert markdown to HTML
        html_content = markdown.markdown(md_content, extensions=['tables', 'fenced_code', 'toc'])
        combined_content += html_content + "\n\n"
    
    # Create final HTML
    toc_html = "\n".join(toc_items)
    final_html = html_template.replace("{date}", datetime.now().strftime("%Y-%m-%d %H:%M:%S"))
    final_html = final_html.replace("{toc_items}", toc_html)
    final_html = final_html.replace("{content}", combined_content)
    
    # Write HTML file
    html_filename = "NEXUS_Complete_Documentation.html"
    with open(html_filename, 'w', encoding='utf-8') as f:
        f.write(final_html)
    
    print(f"✅ HTML file created: {html_filename}")
    
    # Convert to PDF
    try:
        pdf_filename = "NEXUS_Complete_Documentation.pdf"
        options = {
            'page-size': 'A4',
            'margin-top': '0.75in',
            'margin-right': '0.75in',
            'margin-bottom': '0.75in',
            'margin-left': '0.75in',
            'encoding': "UTF-8",
            'no-outline': None,
            'enable-local-file-access': None,
            'print-media-type': None
        }
        
        pdfkit.from_file(html_filename, pdf_filename, options=options)
        print(f"✅ PDF file created: {pdf_filename}")
        
        # Get file sizes
        html_size = os.path.getsize(html_filename) / (1024 * 1024)  # MB
        pdf_size = os.path.getsize(pdf_filename) / (1024 * 1024)   # MB
        
        print(f"\n📊 Summary:")
        print(f"   - Files processed: {len(md_files)}")
        print(f"   - HTML size: {html_size:.2f} MB")
        print(f"   - PDF size: {pdf_size:.2f} MB")
        
    except Exception as e:
        print(f"❌ Error creating PDF: {e}")
        print("HTML file is available for manual conversion")

if __name__ == "__main__":
    combine_markdown_files()