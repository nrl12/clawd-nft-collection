#!/bin/bash

# CLAWD Social Media - SVG to PNG Converter
# Requires: rsvg-convert (install: brew install librsvg)

echo "Converting SVG files to PNG..."

# Twitter Banner (1500x500)
if command -v rsvg-convert &> /dev/null; then
    rsvg-convert -w 1500 -h 500 twitter-banner.svg > twitter-banner.png
    echo "✅ twitter-banner.png (1500x500)"

    # Profile Picture (400x400)
    rsvg-convert -w 400 -h 400 profile-picture.svg > profile-picture.png
    echo "✅ profile-picture.png (400x400)"

    # Grid Showcase (1200x1200)
    rsvg-convert -w 1200 -h 1200 grid-showcase.svg > grid-showcase.png
    echo "✅ grid-showcase.png (1200x1200)"

    # Animated Teaser (800x800) - static version
    rsvg-convert -w 800 -h 800 animated-teaser.svg > animated-teaser.png
    echo "✅ animated-teaser.png (800x800)"

    echo ""
    echo "🎉 All conversions complete!"
else
    echo "❌ rsvg-convert not found!"
    echo ""
    echo "Install with: brew install librsvg"
    echo ""
    echo "Or use online converters:"
    echo "- https://svgtopng.com"
    echo "- https://cloudconvert.com/svg-to-png"
fi
