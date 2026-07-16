import re

with open(r'd:\听力宝\ListeningPlayer\api\routes\materials.ts', 'rb') as f:
    content = f.read()

content = content.replace(b'errors.push(${item.word} 已存在);', b'errors.push(`' + b'${item.word} 已存在' + b'`);')
content = content.replace(b'message: 导入完成，成功  条，失败  条,', b'message: `' + b'导入完成，成功 ${successCount} 条，失败 ${failCount} 条' + b'`,')
content = content.replace(b'res.json({ success: true, message: 成功删除  条 });', b'res.json({ success: true, message: `' + b'成功删除 ${deletedCount} 条' + b'` });')

with open(r'd:\听力宝\ListeningPlayer\api\routes\materials.ts', 'wb') as f:
    f.write(content)

print('materials.ts fixed')
