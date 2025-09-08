#!/bin/bash

# NEXUS Platform XML to JSON Transformation Script
# Architecture Flow: XSD → XML → XSL → JSON → React.js components

echo "🔄 NEXUS Platform: Transforming XML to JSON"
echo "=================================================="

# Define file paths
XML_FILE="nexus_platform_project.xml"
XSL_FILE="nexus_platform_transform.xsl"
JSON_FILE="nexus_platform_project.json"
WORKING_DIR="/home/vboxuser/Documents/nexus-platform/cid_1_nexus_platform/suresundar/data"

# Change to working directory
cd "$WORKING_DIR" || exit 1

echo "📁 Working Directory: $WORKING_DIR"
echo "📄 XML Source: $XML_FILE"
echo "🔧 XSL Transformer: $XSL_FILE"
echo "📋 JSON Output: $JSON_FILE"
echo ""

# Check if required files exist
if [ ! -f "$XML_FILE" ]; then
    echo "❌ Error: $XML_FILE not found"
    exit 1
fi

if [ ! -f "$XSL_FILE" ]; then
    echo "❌ Error: $XSL_FILE not found"
    exit 1
fi

echo "✅ Input files verified"

# Check if xsltproc is available
if ! command -v xsltproc &> /dev/null; then
    echo "❌ Error: xsltproc is not installed"
    echo "Please install it with: sudo apt-get install xsltproc"
    exit 1
fi

echo "✅ XSL processor available"

# Perform the transformation
echo ""
echo "🔄 Performing XSL transformation..."

if xsltproc --output "$JSON_FILE" "$XSL_FILE" "$XML_FILE"; then
    echo "✅ Transformation completed successfully"
    
    # Validate JSON syntax
    if command -v python3 &> /dev/null; then
        echo "🔍 Validating JSON syntax..."
        if python3 -m json.tool "$JSON_FILE" > /dev/null 2>&1; then
            echo "✅ JSON syntax is valid"
        else
            echo "⚠️  Warning: JSON syntax validation failed"
            echo "   The file was created but may contain syntax errors"
        fi
    fi
    
    # Show file size and basic info
    echo ""
    echo "📊 Output Information:"
    echo "   File: $JSON_FILE"
    echo "   Size: $(du -h "$JSON_FILE" | cut -f1)"
    echo "   Lines: $(wc -l < "$JSON_FILE")"
    
    # Show first few lines of output
    echo ""
    echo "📋 JSON Preview (first 10 lines):"
    echo "=================================="
    head -10 "$JSON_FILE"
    echo "..."
    
    echo ""
    echo "🎉 Transformation completed successfully!"
    echo "   The JSON file is ready for React.js component consumption"
    echo "   Full architecture flow: XSD → XML → XSL → JSON → React.js ✅"
    
else
    echo "❌ Transformation failed"
    echo "Check the XSL stylesheet and XML document for errors"
    exit 1
fi