import re

path = r"E:\web\web16\src\data\products.ts"
with open(path, "r", encoding="utf-8") as f:
    content = f.read()

# Replace ["label", "value"] with {"label":"label","value":"value"}
pattern = r'\[\s*"([^"]+)",\s*"([^"]+)"\s*\]'
replacement = r'{"label":"\1","value":"\2"}'
fixed = re.sub(pattern, replacement, content)

with open(path, "w", encoding="utf-8") as f:
    f.write(fixed)

# Count replacements
count = len(re.findall(pattern, content))
print(f"Fixed {count} spec tuples -> objects")
