import codecs

with codecs.open(r'd:\听力宝\ListeningPlayer\api\routes\materials.ts', 'r', 'utf-8', errors='replace') as f:
    content = f.read()

content = content.replace('message: \'服务器错误', 'message: \'服务器错误\'')
content = content.replace('message: \'年级名称不能为空', 'message: \'年级名称不能为空\'')
content = content.replace('message: \'学科名称和年级不能为空', 'message: \'学科名称和年级不能为空\'')
content = content.replace('message: \'版本名称、年级和学科不能为空', 'message: \'版本名称、年级和学科不能为空\'')
content = content.replace('message: \'单元名称、年级、学科和版本不能为空', 'message: \'单元名称、年级、学科和版本不能为空\'')
content = content.replace('message: \'自定义目录名称和关联信息不能为空', 'message: \'自定义目录名称和关联信息不能为空\'')
content = content.replace('message: \'无效数据格式', 'message: \'无效数据格式\'')
content = content.replace('message: \'该年级下存在学科，无法删除', 'message: \'该年级下存在学科，无法删除\'')
content = content.replace('message: \'添加成功', 'message: \'添加成功\'')
content = content.replace('message: \'更新成功', 'message: \'更新成功\'')
content = content.replace('message: \'删除成功', 'message: \'删除成功\'')
content = content.replace('message: \'年级不存在', 'message: \'年级不存在\'')
content = content.replace('message: \'学科不存在', 'message: \'学科不存在\'')
content = content.replace('message: \'该学科下存在版本，无法删除', 'message: \'该学科下存在版本，无法删除\'')
content = content.replace('message: \'版本不存在', 'message: \'版本不存在\'')
content = content.replace('message: \'该版本下存在单元，无法删除', 'message: \'该版本下存在单元，无法删除\'')
content = content.replace('message: \'单元不存在', 'message: \'单元不存在\'')
content = content.replace('message: \'该单元下存在自定义目录，无法删除', 'message: \'该单元下存在自定义目录，无法删除\'')
content = content.replace('message: \'该单元下存在词语，无法删除', 'message: \'该单元下存在词语，无法删除\'')
content = content.replace('message: \'目录不存在', 'message: \'目录不存在\'')
content = content.replace('message: \'该目录下存在词语，无法删除', 'message: \'该目录下存在词语，无法删除\'')
content = content.replace('message: \'该词语已存在', 'message: \'该词语已存在\'')
content = content.replace('message: \'词语不存在', 'message: \'词语不存在\'')

with codecs.open(r'd:\听力宝\ListeningPlayer\api\routes\materials.ts', 'w', 'utf-8') as f:
    f.write(content)

print('fixed')
