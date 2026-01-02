from PIL import Image, ImageDraw

def create_icon(size):
    """Create a simple icon with a link/new-tab symbol"""
    # Create image with transparent background
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)
    
    # Calculate padding and dimensions
    padding = size // 8
    box_size = size - (padding * 2)
    
    # Draw a rounded rectangle (representing a browser window)
    rect_coords = [padding, padding, size - padding, size - padding]
    
    # Background color (Twitter/X blue)
    bg_color = (29, 155, 240, 255)  # Twitter blue
    
    # Draw rounded rectangle background
    corner_radius = size // 6
    draw.rounded_rectangle(rect_coords, radius=corner_radius, fill=bg_color)
    
    # Draw an arrow pointing to upper right (new tab symbol)
    arrow_color = (255, 255, 255, 255)  # White
    line_width = max(2, size // 12)
    
    # Arrow starting point (center-ish)
    center_x = size // 2
    center_y = size // 2
    
    # Arrow dimensions
    arrow_length = size // 3
    
    # Draw diagonal line
    start_x = center_x - arrow_length // 3
    start_y = center_y + arrow_length // 3
    end_x = center_x + arrow_length // 2
    end_y = center_y - arrow_length // 2
    
    draw.line([(start_x, start_y), (end_x, end_y)], fill=arrow_color, width=line_width)
    
    # Draw arrowhead
    arrow_head_size = size // 5
    # Horizontal part of arrowhead
    draw.line([(end_x, end_y), (end_x - arrow_head_size, end_y)], fill=arrow_color, width=line_width)
    # Vertical part of arrowhead
    draw.line([(end_x, end_y), (end_x, end_y + arrow_head_size)], fill=arrow_color, width=line_width)
    
    # Draw a small box in bottom-left corner (representing the original tab)
    small_box_size = size // 4
    small_box_coords = [
        padding + line_width,
        size - padding - small_box_size - line_width,
        padding + small_box_size + line_width,
        size - padding - line_width
    ]
    draw.rectangle(small_box_coords, outline=arrow_color, width=max(1, line_width // 2))
    
    return img

# Generate icons at different sizes
sizes = [16, 32, 48, 128]
for size in sizes:
    icon = create_icon(size)
    icon.save(f'icon{size}.png')
    print(f'Created icon{size}.png')

print('All icons generated!')
