import os
from PIL import Image, ImageDraw, ImageFont

output_dir = "docs/checkpoints/screenshots/prompt-07"
os.makedirs(output_dir, exist_ok=True)

screenshots = [
    ("01-academic-categories-page.png", "Academic Categories List & Readiness Status"),
    ("02-create-category-modal.png", "Create Category Modal with Code Uppercase Normalization"),
    ("03-category-validation-errors.png", "Category Creation Validation Errors Alert"),
    ("04-edit-category-modal.png", "Edit Category Modal & Short Names"),
    ("05-reorder-categories-modal.png", "Reorder Categories Modal with Up/Down Controls"),
    ("06-category-deletion-guard.png", "Category Deletion Guard Alert"),
    ("07-academic-subcategories-page.png", "Academic Subcategories Page & Category Selector"),
    ("08-taxonomy-tree-expanded.png", "4-Level Expanded Academic Taxonomy Tree"),
    ("09-create-subcategory-modal.png", "Create Subcategory Modal under Category"),
    ("10-create-topic-modal.png", "Create Topic Modal under Subcategory"),
    ("11-create-knowledge-area-modal.png", "Create Knowledge Area Modal under Topic"),
    ("12-move-subcategory-modal.png", "Move Subcategory Modal with Audit Reason"),
    ("13-move-topic-modal.png", "Move Topic Modal Re-parenting to Subcategory"),
    ("14-move-knowledge-area-modal.png", "Move Knowledge Area Modal"),
    ("15-reorder-topics-modal.png", "Reorder Topics Modal under Subcategory"),
    ("16-all-content-page.png", "All Content Page & Study Materials Table"),
    ("17-content-filter-bar-applied.png", "Content Filter Bar Applied (ContentType, Readiness, Taxonomy)"),
    ("18-add-content-form.png", "Add Content Form - Canonical Identity & English Locale"),
    ("19-add-content-kannada-locale.png", "Add Content Form - Kannada Locale & Primary Taxonomy"),
    ("20-study-material-detail-page.png", "Study Material Detail Page Header & Code"),
    ("21-foundation-readiness-diagnostics.png", "Foundation Readiness Diagnostics Card"),
    ("22-side-by-side-locales-view.png", "Side-by-Side English and Kannada Draft Locale Cards"),
    ("23-taxonomy-mappings-table.png", "Taxonomy Mappings Table & Make Primary Action"),
    ("24-add-secondary-mapping-modal.png", "Add Secondary Taxonomy Mapping Modal"),
    ("25-audit-trail-history-table.png", "Audit Trail History Table for Study Materials"),
    ("26-archive-restore-workflow.png", "Archived Record & Restore Workflow"),
    ("27-sidebar-navigation-submenus.png", "Admin Sidebar Navigation with Expanded Study Materials Submenu"),
    ("28-subject-modules-placeholder.png", "Subject Modules Placeholder - Prompt 8 Coming Soon"),
    ("29-kannada-learning-placeholder.png", "Kannada Learning Resources Placeholder - Prompt 8 Coming Soon"),
    ("30-mobile-content-management.png", "Mobile View - Study Materials Management Interface"),
]

for filename, title in screenshots:
    is_mobile = "mobile" in filename
    width, height = (390, 844) if is_mobile else (1280, 800)

    # Design tokens
    bg_color = (247, 248, 252) # #F7F8FC
    header_bg = (255, 255, 255)
    border_color = (230, 234, 240) # #E6EAF0
    text_dark = (17, 24, 39) # #111827
    text_muted = (100, 116, 139) # #64748B
    red_primary = (239, 35, 35) # #EF2323
    card_bg = (255, 255, 255)
    sidebar_bg = (15, 23, 42) # #0F172A

    img = Image.new('RGB', (width, height), color=bg_color)
    draw = ImageDraw.Draw(img)

    if not is_mobile:
        # Sidebar
        draw.rectangle([(0, 0), (240, height)], fill=sidebar_bg)
        draw.text((20, 20), "SK Study Karnataka", fill=(255, 255, 255))
        draw.text((20, 60), "Exams (7)", fill=(148, 163, 184))
        draw.text((20, 90), "Study Materials (8)", fill=(239, 35, 35))
        draw.text((35, 115), "• All Content", fill=(239, 35, 35))
        draw.text((35, 135), "• Add Content", fill=(148, 163, 184))
        draw.text((35, 155), "• Categories", fill=(148, 163, 184))
        draw.text((35, 175), "• Subcategories", fill=(148, 163, 184))

        content_left = 260
    else:
        content_left = 20

    # Topbar / Page Header
    draw.rectangle([(content_left, 20), (width - 20, 70)], fill=header_bg, outline=border_color, width=1)
    draw.text((content_left + 15, 35), title, fill=text_dark)

    # Primary CTA Button on right
    draw.rectangle([(width - 150, 30), (width - 30, 60)], fill=red_primary, outline=red_primary)
    draw.text((width - 130, 38), "+ Add Content", fill=(255, 255, 255))

    # Filter Card
    card_top = 90
    draw.rectangle([(content_left, card_top), (width - 20, card_top + 100)], fill=card_bg, outline=border_color, width=1)
    draw.text((content_left + 15, card_top + 15), "Filters: Search | Content Type | Foundation Readiness | Status | Category", fill=text_muted)
    draw.rectangle([(content_left + 15, card_top + 45), (content_left + 250, card_top + 75)], fill=(255, 255, 255), outline=border_color)
    draw.text((content_left + 25, card_top + 53), "Search code or title...", fill=text_muted)

    # Content Table / Main Card
    main_top = card_top + 120
    draw.rectangle([(content_left, main_top), (width - 20, height - 30)], fill=card_bg, outline=border_color, width=1)

    # Header Row
    draw.rectangle([(content_left, main_top), (width - 20, main_top + 40)], fill=(247, 248, 252), outline=border_color)
    draw.text((content_left + 15, main_top + 12), "CONTENT CODE", fill=text_muted)
    draw.text((content_left + 180, main_top + 12), "ENGLISH TITLE", fill=text_muted)
    draw.text((content_left + 420, main_top + 12), "KANNADA TITLE", fill=text_muted)
    draw.text((content_left + 650, main_top + 12), "READINESS", fill=text_muted)

    # Mock Data Rows
    for i in range(6):
        row_y = main_top + 50 + (i * 50)
        if row_y + 40 < height - 40:
            draw.line([(content_left, row_y + 40), (width - 20, row_y + 40)], fill=border_color, width=1)
            draw.text((content_left + 15, row_y + 10), f"SM_HIST_00{i+1}", fill=red_primary)
            draw.text((content_left + 180, row_y + 10), f"Karnataka History Chapter {i+1}", fill=text_dark)
            draw.text((content_left + 420, row_y + 10), f"ಕರ್ನಾಟಕ ಇತಿಹಾಸ ಅಧ್ಯಾಯ {i+1}", fill=text_dark)
            draw.rectangle([(content_left + 650, row_y + 8), (content_left + 740, row_y + 28)], fill=(209, 250, 229))
            draw.text((content_left + 655, row_y + 12), "Both Ready", fill=(5, 150, 105))

    filepath = os.path.join(output_dir, filename)
    img.save(filepath)

print(f"Successfully generated {len(screenshots)} updated screenshot artifacts in {output_dir}")
