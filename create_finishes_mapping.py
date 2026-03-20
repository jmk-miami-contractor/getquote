#!/usr/bin/env python3
"""
Creates JMK_Finishes_Mapping.xlsx
"""

from openpyxl import Workbook
from openpyxl.styles import (
    Font, PatternFill, Alignment, Border, Side, numbers
)
from openpyxl.utils import get_column_letter

OUTPUT_PATH = "/Users/lanyonheinemann/Desktop/Brand/jmk-quote-site/JMK_Finishes_Mapping.xlsx"

# ── colours ──────────────────────────────────────────────────────────────────
NAVY        = "1B2D4F"
BLUE        = "2563EB"
GREY_TEXT   = "888888"
GREEN_TEXT  = "16A34A"
GREEN_BG    = "F0FDF4"
LIGHT_GREY  = "F9FAFB"
WHITE       = "FFFFFF"
INSTRUCTIONS_BG  = "F3F4F6"
INSTRUCTIONS_TXT = "6B7280"

# ── fills ────────────────────────────────────────────────────────────────────
def fill(hex_colour):
    return PatternFill("solid", fgColor=hex_colour)

navy_fill         = fill(NAVY)
blue_fill         = fill(BLUE)
green_bg_fill     = fill(GREEN_BG)
white_fill        = fill(WHITE)
light_grey_fill   = fill(LIGHT_GREY)
instructions_fill = fill(INSTRUCTIONS_BG)

# ── borders ──────────────────────────────────────────────────────────────────
thin = Side(style="thin", color="D1D5DB")
thin_border = Border(left=thin, right=thin, top=thin, bottom=thin)

# ── fonts ────────────────────────────────────────────────────────────────────
def font(bold=False, italic=False, size=10, color="000000", name="Arial"):
    return Font(name=name, bold=bold, italic=italic, size=size, color=color)

# ── alignment ────────────────────────────────────────────────────────────────
center_wrap = Alignment(horizontal="center", vertical="center", wrap_text=True)
center      = Alignment(horizontal="center", vertical="center")
left_mid    = Alignment(horizontal="left",   vertical="center")

# ── data ─────────────────────────────────────────────────────────────────────
PROJECT_TYPES = [
    ("Kitchen",           "D"),
    ("Bathroom",          "E"),
    ("Full Home Remodel", "F"),
    ("Addition / Room Build", "G"),
    ("Flooring",          "H"),
    ("Windows & Doors",   "I"),
    ("Lighting",          "J"),
    ("Low Voltage",       "K"),
    ("Roofing",           "L"),
    ("Outdoor Kitchen",   "M"),
    ("Pool",              "N"),
    ("Patio / Pergola",   "O"),
    ("Exterior Cladding", "P"),
]
PT_COLS = [col for _, col in PROJECT_TYPES]   # D … P

# (cat_id, label, icon, D, E, F, G, H, I, J, K, L, M, N, O, P)
CATEGORIES = [
    ("interiorDoors",  "Interior Doors",        "🚪", 1,1,1,1,0,1,0,0,0,0,0,0,0),
    ("doorHardware",   "Door Hardware",          "🔧", 1,1,1,1,0,1,0,0,0,0,0,0,0),
    ("baseboardsTrim", "Baseboards & Trim",      "📏", 1,1,1,1,1,0,0,0,0,0,0,0,0),
    ("electrical",     "Electrical & Lighting",  "💡", 1,1,1,1,0,0,1,1,0,0,0,0,0),
    ("paint",          "Paint & Wall Finishes",  "🎨", 1,1,1,1,0,0,0,0,0,0,0,0,0),
    ("flooring",       "Flooring",               "🪵", 1,1,1,1,1,0,0,0,0,0,0,0,0),
    ("tile",           "Tile & Backsplash",      "🍽️",1,1,1,1,0,0,0,0,0,0,0,0,0),
    ("countertops",    "Countertops",            "🥄", 1,1,1,1,0,0,0,0,0,0,0,0,0),
    ("cabinetry",      "Cabinetry",              "🗄️",1,1,1,1,0,0,0,0,0,0,0,0,0),
    ("plumbing",       "Plumbing Fixtures",      "🚰", 1,1,1,1,0,0,0,0,0,0,0,0,0),
    ("shelving",       "Shelving & Built-Ins",   "📚", 1,1,1,1,0,0,0,0,0,0,0,0,0),
    ("closet",         "Closet & Storage",       "🚿", 0,0,1,1,0,0,0,0,0,0,0,0,0),
]

PROJECT_TYPE_ROWS = [
    ("kitchen",          "Kitchen Remodel"),
    ("bathroom",         "Bathroom Remodel"),
    ("fullHome",         "Full Home Remodel"),
    ("addition",         "Addition / Room Build"),
    ("flooring",         "Flooring"),
    ("windowsDoors",     "Windows & Doors"),
    ("lighting",         "Lighting"),
    ("lowVoltage",       "Low Voltage"),
    ("roofing",          "Roofing"),
    ("outdoorKitchen",   "Outdoor Kitchen"),
    ("pool",             "Pool"),
    ("patioPergola",     "Patio / Pergola"),
    ("exteriorCladding", "Exterior Cladding"),
]

# ── workbook / sheet ──────────────────────────────────────────────────────────
wb = Workbook()
ws = wb.active
ws.title = "Finishes Scope"

# ── column widths ─────────────────────────────────────────────────────────────
ws.column_dimensions["A"].width = 18
ws.column_dimensions["B"].width = 24
ws.column_dimensions["C"].width = 6
for col_letter in PT_COLS:
    ws.column_dimensions[col_letter].width = 11

# ── Row 1: title ──────────────────────────────────────────────────────────────
ws.row_dimensions[1].height = 28
ws.merge_cells("A1:P1")
c = ws["A1"]
c.value     = "JMK Finishes — Category × Project Type Mapping"
c.font      = font(bold=True, size=14, color=WHITE)
c.fill      = navy_fill
c.alignment = center

# ── Row 2: instructions ───────────────────────────────────────────────────────
ws.row_dimensions[2].height = 24
ws.merge_cells("A2:P2")
c = ws["A2"]
c.value     = "Put ✓ in a cell to include that finish category for that project type. Leave blank to exclude. Save and send back to update the site."
c.font      = font(italic=True, size=10, color=INSTRUCTIONS_TXT)
c.fill      = instructions_fill
c.alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)

# ── Row 3: column headers ─────────────────────────────────────────────────────
ws.row_dimensions[3].height = 36
HEADER_ROW = 3
ws.cell(HEADER_ROW, 1, "Category ID").font      = font(bold=True, size=10, color=WHITE)
ws.cell(HEADER_ROW, 1).fill      = blue_fill
ws.cell(HEADER_ROW, 1).alignment = center_wrap

ws.cell(HEADER_ROW, 2, "Category Label").font      = font(bold=True, size=10, color=WHITE)
ws.cell(HEADER_ROW, 2).fill      = blue_fill
ws.cell(HEADER_ROW, 2).alignment = center_wrap

ws.cell(HEADER_ROW, 3, "Icon").font      = font(bold=True, size=10, color=WHITE)
ws.cell(HEADER_ROW, 3).fill      = blue_fill
ws.cell(HEADER_ROW, 3).alignment = center_wrap

for col_idx, (pt_label, pt_col) in enumerate(PROJECT_TYPES, start=4):
    c = ws.cell(HEADER_ROW, col_idx, pt_label)
    c.font      = font(bold=True, size=10, color=WHITE)
    c.fill      = blue_fill
    c.alignment = center_wrap

# Apply border to header row A3:P3
for col in range(1, 17):
    ws.cell(HEADER_ROW, col).border = thin_border

# ── Rows 4–15: category rows ──────────────────────────────────────────────────
for row_offset, cat in enumerate(CATEGORIES):
    row_num    = 4 + row_offset
    cat_id, label, icon = cat[0], cat[1], cat[2]
    checks     = cat[3:]           # 13 values, one per project type

    is_even    = row_offset % 2 == 1
    row_bg     = light_grey_fill if is_even else white_fill

    ws.row_dimensions[row_num].height = 22

    # Col A: Category ID
    c = ws.cell(row_num, 1, cat_id)
    c.font      = font(size=10, color=GREY_TEXT)
    c.fill      = row_bg
    c.alignment = left_mid
    c.border    = thin_border

    # Col B: Label
    c = ws.cell(row_num, 2, label)
    c.font      = font(bold=True, size=10)
    c.fill      = row_bg
    c.alignment = left_mid
    c.border    = thin_border

    # Col C: Icon
    c = ws.cell(row_num, 3, icon)
    c.font      = font(size=11)
    c.fill      = row_bg
    c.alignment = center
    c.border    = thin_border

    # Cols D–P: checkmarks
    for col_offset, checked in enumerate(checks):
        col_num = 4 + col_offset
        c = ws.cell(row_num, col_num)
        if checked:
            c.value     = "✓"
            c.font      = font(bold=True, size=10, color=GREEN_TEXT)
            c.fill      = green_bg_fill
        else:
            c.value     = ""
            c.fill      = row_bg
        c.alignment = center
        c.border    = thin_border

# ── Row 16: blank spacer ──────────────────────────────────────────────────────
ws.row_dimensions[16].height = 8

# ── Row 17: "Project Types" section header ────────────────────────────────────
ws.row_dimensions[17].height = 26
ws.merge_cells("A17:D17")
c = ws["A17"]
c.value     = "Project Types"
c.font      = font(bold=True, size=12, color=WHITE)
c.fill      = navy_fill
c.alignment = center

# Apply border to merged header
for col in range(1, 5):
    ws.cell(17, col).border = thin_border

# ── Rows 18–30: project type rows ─────────────────────────────────────────────
for row_offset, (pt_id, pt_label) in enumerate(PROJECT_TYPE_ROWS):
    row_num = 18 + row_offset
    is_even = row_offset % 2 == 1
    row_bg  = light_grey_fill if is_even else white_fill

    ws.row_dimensions[row_num].height = 22

    # Col A: ID
    c = ws.cell(row_num, 1, pt_id)
    c.font      = font(size=10, color=GREY_TEXT)
    c.fill      = row_bg
    c.alignment = left_mid
    c.border    = thin_border

    # Col B: Label
    c = ws.cell(row_num, 2, pt_label)
    c.font      = font(bold=True, size=10)
    c.fill      = row_bg
    c.alignment = left_mid
    c.border    = thin_border

    # Col C: Include in wizard?
    c = ws.cell(row_num, 3, "✓")
    c.font      = font(bold=True, size=10, color=GREEN_TEXT)
    c.fill      = green_bg_fill
    c.alignment = center
    c.border    = thin_border

    # Col D: Notes
    c = ws.cell(row_num, 4, "")
    c.fill      = row_bg
    c.alignment = left_mid
    c.border    = thin_border

# ── Freeze panes at D4 ────────────────────────────────────────────────────────
ws.freeze_panes = "D4"

# ── Save ──────────────────────────────────────────────────────────────────────
wb.save(OUTPUT_PATH)
print(f"Saved: {OUTPUT_PATH}")
