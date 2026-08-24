import re

path = r"E:\web\web16\src\data\products.ts"
with open(path, "r", encoding="utf-8") as f:
    content = f.read()

# Fix images arrays: [{"label":"X","value":"Y"},...] -> ["X","Y",...]
# Also fix tags arrays that got mangled
# Pattern: "images": [{"label":"...","value":"..."}, ...]
def fix_array(match):
    inner = match.group(1)
    # Extract all label values
    labels = re.findall(r'"label":"([^"]*)"', inner)
    if labels:
        return '"images": [' + ', '.join(f'"{l}"' for l in labels) + ']'
    return match.group(0)

content = re.sub(
    r'"images":\s*\[([^\]]+)\]',
    fix_array,
    content
)

# Also fix tags: [{"label":"X","value":"Y"}] -> ["X","Y"]
def fix_tags(match):
    inner = match.group(1)
    labels = re.findall(r'"label":"([^"]*)"', inner)
    if labels:
        return '"tags": [' + ', '.join(f'"{l}"' for l in labels) + ']'
    return match.group(0)

content = re.sub(
    r'"tags":\s*\[([^\]]+)\]',
    fix_tags,
    content
)

# Also fix features: [{"label":"X","value":"Y"}] -> ["X","Y"]
def fix_features(match):
    inner = match.group(1)
    labels = re.findall(r'"label":"([^"]*)"', inner)
    if labels:
        return '"features": [' + ', '.join(f'"{l}"' for l in labels) + ']'
    return match.group(0)

content = re.sub(
    r'"features":\s*\[([^\]]+)\]',
    fix_features,
    content
)

with open(path, "w", encoding="utf-8") as f:
    f.write(content)

print("Fixed images/tags/features arrays back to string arrays")
