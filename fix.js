const fs = require('fs');
const c = fs.readFileSync('d:\\听力宝\\ListeningPlayer\\src\\api\\client.ts', 'utf-8');

let r = c;
r = r.replace("'Authorization: Bearer  '", "'Authorization': 'Bearer ' + token");
r = r.replace('request(/materials/grades/, {', 'request(`/materials/grades/${id}`, {');
r = r.replace('request(/materials/subjects/, {', 'request(`/materials/subjects/${id}`, {');
r = r.replace('request(/materials/versions/, {', 'request(`/materials/versions/${id}`, {');
r = r.replace('request(/materials/units/, {', 'request(`/materials/units/${id}`, {');
r = r.replace('request(/materials/custom-directories/, {', 'request(`/materials/custom-directories/${id}`, {');
r = r.replace('request(/materials/words/, {', 'request(`/materials/words/${id}`, {');
r = r.replace('request(/wrong-words/, {', 'request(`/wrong-words/${id}`, {');

r = r.replace('request(/materials/subjects/)', 'request(`/materials/subjects/${gradeId}`)');
r = r.replace('request(/materials/versions//)', 'request(`/materials/versions/${gradeId}/${subjectId}`)');
r = r.replace('request(/materials/units///)', 'request(`/materials/units/${gradeId}/${subjectId}/${versionId}`)');
r = r.replace('request(/materials/custom-directories/)', 'request(`/materials/custom-directories/${unitId}`)');
r = r.replace('request(/wrong-words/word/)', 'request(`/wrong-words/word/${wordId}`)');

r = r.replace('const url = directoryId ? /materials/words/?directoryId= : /materials/words/;', 'const url = directoryId ? `/materials/words/${unitId}?directoryId=${directoryId}` : `/materials/words/${unitId}`;');

fs.writeFileSync('d:\\听力宝\\ListeningPlayer\\src\\api\\client.ts', r, 'utf-8');
console.log('done');
