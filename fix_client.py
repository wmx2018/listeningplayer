import codecs

with codecs.open(r'd:\听力宝\ListeningPlayer\src\api\client.ts', 'r', 'utf-8', errors='replace') as f:
    content = f.read()

content = content.replace("'Authorization: Bearer  '", "'Authorization': 'Bearer ' + token")
content = content.replace('fetch(${BASE_URL},', 'fetch(`${BASE_URL}${url}`')

content = content.replace("request(/materials/grades/, {", "request(`/materials/grades/${id}`, {")
content = content.replace("request(/materials/subjects/, {", "request(`/materials/subjects/${id}`, {")
content = content.replace("request(/materials/versions/, {", "request(`/materials/versions/${id}`, {")
content = content.replace("request(/materials/units/, {", "request(`/materials/units/${id}`, {")
content = content.replace("request(/materials/custom-directories/, {", "request(`/materials/custom-directories/${id}`, {")
content = content.replace("request(/materials/words/, {", "request(`/materials/words/${id}`, {")
content = content.replace("request(/wrong-words/, {", "request(`/wrong-words/${id}`, {")

content = content.replace("request(/materials/subjects/)", "request(`/materials/subjects/${gradeId}`)")
content = content.replace("request(/materials/versions//)", "request(`/materials/versions/${gradeId}/${subjectId}`)")
content = content.replace("request(/materials/units///)", "request(`/materials/units/${gradeId}/${subjectId}/${versionId}`)")
content = content.replace("request(/materials/custom-directories/)", "request(`/materials/custom-directories/${unitId}`)")
content = content.replace("request(/wrong-words/word/)", "request(`/wrong-words/word/${wordId}`)")

content = content.replace("const url = directoryId ? /materials/words/?directoryId= : /materials/words/;", "const url = directoryId ? `/materials/words/${unitId}?directoryId=${directoryId}` : `/materials/words/${unitId}`;")

with codecs.open(r'd:\听力宝\ListeningPlayer\src\api\client.ts', 'w', 'utf-8') as f:
    f.write(content)

print('done')
import
codecs
