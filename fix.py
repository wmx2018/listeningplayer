import re

with open(r'd:\听力宝\ListeningPlayer\api\routes\materials.ts', 'r', encoding='utf-8', errors='ignore') as f:
    content = f.read()

content = re.sub(r"message: '([^']*)'\s*\}\);", r"message: '\1' });", content)

with open(r'd:\听力宝\ListeningPlayer\api\routes\materials.ts', 'w', encoding='utf-8') as f:
    f.write(content)

print('fixed')
