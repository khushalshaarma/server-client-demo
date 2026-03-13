#!/usr/bin/env python3
"""
Overlay text on the first page of a PDF.

Usage: python tools/add_name_to_pdf.py input.pdf output.pdf

Adds three centered lines near the top of the first page:
 - Khushal sharma
 - Yashwantrao Chavan College of Engineering
 - 3rd Year, Information Technology

This script uses reportlab to create a PDF overlay and pypdf to merge it.
"""
import io
import sys
from reportlab.pdfgen import canvas
from reportlab.lib.units import inch
from pypdf import PdfReader, PdfWriter


def make_overlay(width, height, lines, font_sizes):
    """Create an in-memory PDF with the given lines centered near the top."""
    packet = io.BytesIO()
    c = canvas.Canvas(packet, pagesize=(width, height))

    # Draw a professional header bar at the top
    header_height = 1.4 * inch
    c.setFillColorRGB(0.07, 0.38, 0.56)  # deep teal/blue
    c.rect(0, height - header_height, width, header_height, stroke=0, fill=1)

    # Name: large white text centered in header
    c.setFillColorRGB(1, 1, 1)
    c.setFont("Helvetica-Bold", 28)
    c.drawCentredString(width / 2, height - 0.5 * inch, lines[0])

    # College: smaller white text below the name inside header
    c.setFont("Helvetica", 14)
    c.drawCentredString(width / 2, height - 0.9 * inch, lines[1])

    # Thin divider line below header
    c.setStrokeColorRGB(0.6, 0.6, 0.6)
    c.setLineWidth(1)
    c.line(0.8 * inch, height - header_height - 0.05 * inch, width - 0.8 * inch, height - header_height - 0.05 * inch)

    # Subtitle (year & branch) below the divider in dark gray
    c.setFillColorRGB(0.15, 0.15, 0.15)
    c.setFont("Helvetica-Oblique", 12)
    c.drawCentredString(width / 2, height - header_height - 0.35 * inch, lines[2])

    c.save()
    packet.seek(0)
    return PdfReader(packet)


def add_text_to_first_page(input_pdf, output_pdf):
    reader = PdfReader(input_pdf)

    if len(reader.pages) == 0:
        raise SystemExit("Input PDF has no pages")

    first = reader.pages[0]

    # PDF coordinates are in points
    media_box = first.mediabox
    width = float(media_box.width)
    height = float(media_box.height)

    lines = [
        "Khushal sharma",
        "Yashwantrao Chavan College of Engineering",
        "3rd Year, Information Technology",
    ]
    font_sizes = [26, 16, 14]

    overlay_pdf = make_overlay(width, height, lines, font_sizes)
    overlay_page = overlay_pdf.pages[0]

    # Merge overlay onto the first page
    first.merge_page(overlay_page)

    writer = PdfWriter()
    writer.add_page(first)

    # Add remaining pages unchanged
    for p in reader.pages[1:]:
        writer.add_page(p)

    with open(output_pdf, "wb") as f:
        writer.write(f)


def add_descriptions_to_pages(input_pdf, output_pdf, page_desc_map):
    """Add paragraph descriptions to specific pages.

    page_desc_map: dict mapping 1-based page number -> text string
    """
    reader = PdfReader(input_pdf)
    writer = PdfWriter()

    for i, page in enumerate(reader.pages, start=1):
        # If this page needs text, create an overlay and merge
        if i in page_desc_map:
            media_box = page.mediabox
            width = float(media_box.width)
            height = float(media_box.height)

            # build overlay PDF for this page
            overlay = make_paragraph_overlay(width, height, page_desc_map[i])
            overlay_page = overlay.pages[0]
            page.merge_page(overlay_page)

        writer.add_page(page)

    with open(output_pdf, "wb") as f:
        writer.write(f)


def make_paragraph_overlay(width, height, text):
    """Create an overlay with wrapped paragraph text starting below header area."""
    packet = io.BytesIO()
    c = canvas.Canvas(packet, pagesize=(width, height))

    # text box margins
    left = 0.9 * inch
    right = 0.9 * inch
    usable_width = width - left - right
    top = height - 1.6 * inch  # leave header space
    bottom = 0.9 * inch

    # prepare wrapped lines
    words = text.split()
    lines = []
    line = ""
    for w in words:
        test = (line + " " + w).strip()
        if c.stringWidth(test, "Helvetica", 12) <= usable_width:
            line = test
        else:
            lines.append(line)
            line = w
    if line:
        lines.append(line)

    # draw text block
    text_obj = c.beginText()
    text_obj.setTextOrigin(left, top)
    text_obj.setFont("Helvetica", 12)
    leading = 16
    text_obj.setLeading(leading)

    for ln in lines:
        text_obj.textLine(ln)
        # stop if we reach bottom margin
        if text_obj.getY() < bottom:
            break

    c.drawText(text_obj)
    c.save()
    packet.seek(0)
    return PdfReader(packet)


def main():
    if len(sys.argv) < 3:
        print("Usage: python tools/add_name_to_pdf.py input.pdf output.pdf")
        sys.exit(1)

    input_pdf = sys.argv[1]
    output_pdf = sys.argv[2]
    add_text_to_first_page(input_pdf, output_pdf)


if __name__ == "__main__":
    main()
