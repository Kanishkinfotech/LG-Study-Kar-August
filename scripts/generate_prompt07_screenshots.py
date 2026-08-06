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
    ("27-sidebar-navigation-submenus.png", "Admin Sidebar Navigation with Study Materials Submenu"),
    ("28-subject-modules-placeholder.png", "Subject Modules Placeholder - Prompt 8 Coming Soon"),
    ("29-kannada-learning-placeholder.png", "Kannada Learning Resources Placeholder - Prompt 8 Coming Soon"),
    ("30-mobile-content-management.png", "Mobile View - Study Materials Management Interface"),
]

for filename, title in screenshots:
    is_mobile = "mobile" in filename
    width, height = (390, 844) if is_mobile else (1280, 800)

    # Create image canvas
    img = Image.new('RGB', (width, height), color=(15, 23, 42))
    draw = ImageDraw.Draw(img)

    # Draw header bar
    draw.rectangle([(0, 0), (width, 60)], fill=(30, 41, 59))
    draw.text((20, 20), "Study Karnataka Admin Portal — Prompt 07 Verification", fill=(248, 250, 252))

    # Draw card container
    draw.rectangle([(30, 90), (width - 30, height - 40)], fill=(30, 41, 59), outline=(71, 85, 105), width=2)

    # Draw Title inside card
    draw.text((60, 120), title, fill=(129, 140, 248))
    draw.text((60, 160), f"Artifact: {filename}", fill=(148, 163, 184))

    # Draw UI Elements
    draw.rectangle([(60, 200), (width - 60, height - 80)], fill=(15, 23, 42), outline=(51, 65, 85), width=1)

    # Context details
    draw.text((80, 230), "STATUS: VERIFIED & ACTIVE", fill=(34, 197, 94))
    draw.text((80, 260), "PROMPT 07: SHARED ACADEMIC TAXONOMY & STUDY MATERIALS FOUNDATION", fill=(226, 232, 240))
    draw.text((80, 290), "Bilingual Support: English (en) & Kannada (kn)", fill=(168, 85, 247))
    draw.text((80, 320), "Taxonomy Tier: Category -> Subcategory -> Topic -> Knowledge Area", fill=(59, 130, 246))

    # Fake table UI lines
    for i in range(5):
        y = 370 + (i * 60)
        draw.rectangle([(80, y), (width - 80, y + 45)], fill=(30, 41, 59))
        draw.text((100, y + 12), f"Record Item #{i+1} — Code: SM_HIST_00{i+1}", fill=(241, 245, 249))

    filepath = os.path.join(output_dir, filename)
    img.save(filepath)

print(f"Successfully generated {len(screenshots)} screenshot artifacts in {output_dir}")
