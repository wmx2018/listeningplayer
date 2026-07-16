import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../../store/useStore';
import { materialsApi, Grade, Subject, Version, CustomDirectory, Unit, Word } from '../../api/client';
import { ArrowLeft, Plus, Search, Trash2, Edit2, Upload, X, Save, FolderOpen, ChevronRight, BookOpen, Star } from 'lucide-react';

export default function AdminMaterials() {
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [versions, setVersions] = useState<Version[]>([]);
  const [customDirectories, setCustomDirectories] = useState<CustomDirectory[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);
  const [words, setWords] = useState<Word[]>([]);
  const [selectedGrade, setSelectedGrade] = useState<number | ''>('');
  const [selectedSubject, setSelectedSubject] = useState<number | ''>('');
  const [selectedVersion, setSelectedVersion] = useState<number | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [selectedCustomDirectory, setSelectedCustomDirectory] = useState<CustomDirectory | null>(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [showAddWordModal, setShowAddWordModal] = useState(false);
  const [showAddUnitModal, setShowAddUnitModal] = useState(false);
  const [showAddVersionModal, setShowAddVersionModal] = useState(false);
  const [showAddSubjectModal, setShowAddSubjectModal] = useState(false);
  const [showAddGradeModal, setShowAddGradeModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [showAddCustomDirectoryModal, setShowAddCustomDirectoryModal] = useState(false);
  const [newWord, setNewWord] = useState({ word: '', phonetic: '', meaning: '' });
  const [newUnit, setNewUnit] = useState('');
  const [newVersion, setNewVersion] = useState('');
  const [newSubject, setNewSubject] = useState('');
  const [newGrade, setNewGrade] = useState('');
  const [newCustomDirectory, setNewCustomDirectory] = useState({ name: '', description: '' });
  const [selectedWordIds, setSelectedWordIds] = useState<Set<number>>(new Set());
  const [editingWord, setEditingWord] = useState<Word | null>(null);
  const [editingItem, setEditingItem] = useState<{ type: 'grade' | 'subject' | 'version' | 'unit' | 'customDirectory'; item: any } | null>(null);
  const [importText, setImportText] = useState('');
  
  const navigate = useNavigate();
  const user = useStore((state) => state.user);

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/admin/login');
      return;
    }
    
    loadGrades();
    loadSubjects();
    loadVersions();
    loadUnits();
    loadCustomDirectories();
  }, []);

  const loadGrades = async () => {
    const response = await materialsApi.getGrades();
    if (response.success && response.data) {
      setGrades(response.data);
    }
  };

  const loadSubjects = async () => {
    const response = await materialsApi.getSubjects();
    if (response.success && response.data) {
      setSubjects(response.data);
    }
  };

  const loadVersions = async () => {
    const response = await materialsApi.getVersions();
    if (response.success && response.data) {
      setVersions(response.data);
    }
  };

  const loadUnits = async () => {
    const gradeId = selectedGrade ? Number(selectedGrade) : undefined;
    const subjectId = selectedSubject ? Number(selectedSubject) : undefined;
    const versionId = selectedVersion !== null ? selectedVersion : undefined;
    console.log('loadUnits params:', { gradeId, subjectId, versionId });
    const response = await materialsApi.getUnits(subjectId, versionId, true, gradeId);
    if (response.success && response.data) {
      setUnits(response.data);
    }
  };

  const loadCustomDirectories = async () => {
    const response = await materialsApi.getCustomDirectories();
    if (response.success && response.data) {
      setCustomDirectories(response.data);
    }
  };

  const handleAddCustomDirectory = async () => {
    if (!newCustomDirectory.name.trim()) return;
    if (!selectedUnit) {
      alert('请先选择单元');
      return;
    }
    
    const response = await materialsApi.createCustomDirectory({
      name: newCustomDirectory.name.trim(),
      description: newCustomDirectory.description.trim(),
      unit_id: selectedUnit.id,
    });
    
    if (response.success) {
      setNewCustomDirectory({ name: '', description: '' });
      setShowAddCustomDirectoryModal(false);
      loadCustomDirectories();
    } else {
      alert(response.message);
    }
  };

  const handleCustomDirectorySelect = (directory: CustomDirectory) => {
    setSelectedCustomDirectory(directory);
    if (selectedUnit) {
      loadWords(selectedUnit.id, directory.id);
    }
  };

  const handleAddWord = async () => {
    if (!newWord.word.trim() || !selectedUnit) return;
    
    const response = await materialsApi.createWord({
      word: newWord.word.trim(),
      phonetic: newWord.phonetic.trim(),
      meaning: newWord.meaning.trim(),
      unit_id: selectedUnit.id,
      directory_id: selectedCustomDirectory?.id || null,
      grade_id: selectedGrade ? Number(selectedGrade) : 0,
      subject_id: selectedSubject ? Number(selectedSubject) : 0,
      version_id: selectedVersion || null,
    });
    
    if (response.success) {
      setNewWord({ word: '', phonetic: '', meaning: '' });
      setShowAddWordModal(false);
      loadWords(selectedUnit.id, selectedCustomDirectory?.id);
    } else {
      alert(response.message);
    }
  };

  const loadWords = async (unitId: number, directoryId?: number) => {
    const response = await materialsApi.getWords(
      unitId, 
      directoryId, 
      selectedGrade ? Number(selectedGrade) : undefined,
      selectedSubject ? Number(selectedSubject) : undefined,
      selectedVersion !== null ? selectedVersion : undefined
    );
    if (response.success && response.data) {
      setWords(response.data);
    }
  };

  const handleGradeChange = (gradeId: number) => {
    setSelectedGrade(gradeId);
    setSelectedSubject('');
    setSelectedVersion(null);
    setSelectedUnit(null);
    setSelectedCustomDirectory(null);
    setWords([]);
    const response = materialsApi.getUnits(undefined, undefined, true, gradeId);
    response.then(res => {
      if (res.success && res.data) {
        setUnits(res.data);
      }
    });
  };

  const handleSubjectChange = (subjectId: number) => {
    setSelectedSubject(subjectId);
    setSelectedVersion(null);
    setSelectedUnit(null);
    setSelectedCustomDirectory(null);
    setWords([]);
    const gradeId = selectedGrade ? Number(selectedGrade) : undefined;
    const response = materialsApi.getUnits(subjectId, undefined, true, gradeId);
    response.then(res => {
      if (res.success && res.data) {
        setUnits(res.data);
      }
    });
  };

  const handleVersionChange = (versionId: number) => {
    const newVersionId = isNaN(versionId) ? null : versionId;
    setSelectedVersion(newVersionId);
    setSelectedUnit(null);
    setSelectedCustomDirectory(null);
    setWords([]);
    const gradeId = selectedGrade ? Number(selectedGrade) : undefined;
    const subjectId = selectedSubject ? Number(selectedSubject) : undefined;
    const response = materialsApi.getUnits(subjectId, newVersionId !== null ? newVersionId : undefined, true, gradeId);
    response.then(res => {
      if (res.success && res.data) {
        setUnits(res.data);
      }
    });
  };

  const handleUnitSelect = (unit: Unit) => {
    setSelectedUnit(unit);
    setSelectedCustomDirectory(null);
    loadWords(unit.id, undefined);
  };

  const handleAddUnit = async () => {
    if (!newUnit.trim()) return;
    
    const response = await materialsApi.createUnit({
      name: newUnit.trim(),
    });
    
    if (response.success) {
      setNewUnit('');
      setShowAddUnitModal(false);
      loadUnits();
    } else {
      alert(response.message);
    }
  };

  const handleAddVersion = async () => {
    if (!newVersion.trim()) return;
    
    const response = await materialsApi.createVersion({
      name: newVersion.trim(),
    });
    
    if (response.success) {
      setNewVersion('');
      setShowAddVersionModal(false);
      loadVersions();
    } else {
      alert(response.message);
    }
  };

  const handleAddSubject = async () => {
    if (!newSubject.trim()) return;
    
    const response = await materialsApi.createSubject({
      name: newSubject.trim(),
    });
    
    if (response.success) {
      setNewSubject('');
      setShowAddSubjectModal(false);
      loadSubjects();
    } else {
      alert(response.message);
    }
  };

  const handleAddGrade = async () => {
    if (!newGrade.trim()) return;
    
    const response = await materialsApi.createGrade({
      name: newGrade.trim(),
    });
    
    if (response.success) {
      setNewGrade('');
      setShowAddGradeModal(false);
      loadGrades();
    } else {
      alert(response.message);
    }
  };

  const handleEditItem = async () => {
    if (!editingItem) return;
    
    const { type, item } = editingItem;
    const newName = prompt('请输入新名称', item.name);
    if (!newName?.trim()) return;
    
    let response;
    switch (type) {
      case 'grade':
        response = await materialsApi.updateGrade(item.id, { name: newName.trim() });
        if (response.success) loadGrades();
        break;
      case 'subject':
        response = await materialsApi.updateSubject(item.id, { name: newName.trim() });
        if (response.success) loadSubjects();
        break;
      case 'version':
        response = await materialsApi.updateVersion(item.id, { name: newName.trim() });
        if (response.success) loadVersions();
        break;
      case 'unit':
        response = await materialsApi.updateUnit(item.id, { name: newName.trim() });
        if (response.success) loadUnits();
        break;
      case 'customDirectory':
        response = await materialsApi.updateCustomDirectory(item.id, { name: newName.trim() });
        if (response.success) loadCustomDirectories();
        break;
    }
    
    if (response?.success) {
      setEditingItem(null);
    } else {
      alert(response?.message || '编辑失败');
    }
  };

  const handleDeleteItem = async (type: 'grade' | 'subject' | 'version' | 'unit' | 'customDirectory', item: any) => {
    if (!confirm(`确定删除"${item.name}"吗？`)) return;
    
    let response;
    switch (type) {
      case 'grade':
        response = await materialsApi.deleteGrade(item.id);
        if (response.success) {
          loadGrades();
          setSelectedGrade('');
          setSelectedUnit(null);
          setWords([]);
        }
        break;
      case 'subject':
        response = await materialsApi.deleteSubject(item.id);
        if (response.success) {
          loadSubjects();
          setSelectedSubject('');
          setSelectedUnit(null);
          setWords([]);
        }
        break;
      case 'version':
        response = await materialsApi.deleteVersion(item.id);
        if (response.success) {
          loadVersions();
          setSelectedVersion(null);
          setWords([]);
        }
        break;
      case 'unit':
        response = await materialsApi.deleteUnit(item.id);
        if (response.success) {
          loadUnits();
          setSelectedUnit(null);
          setWords([]);
        }
        break;
      case 'customDirectory':
        response = await materialsApi.deleteCustomDirectory(item.id);
        if (response.success) {
          loadCustomDirectories();
          setSelectedCustomDirectory(null);
          if (selectedUnit) loadWords(selectedUnit.id, undefined);
        }
        break;
    }
    
    if (!response?.success) {
      alert(response?.message || '删除失败');
    }
  };

  const handleUpdateWord = async () => {
    if (!editingWord) return;
    
    const response = await materialsApi.updateWord(editingWord.id, {
      word: editingWord.word.trim(),
      phonetic: editingWord.phonetic.trim(),
      meaning: editingWord.meaning.trim(),
    });
    
    if (response.success) {
      setEditingWord(null);
      loadWords(selectedUnit!.id, selectedCustomDirectory?.id);
    } else {
      alert(response.message);
    }
  };

  const handleDeleteWord = async (id: number) => {
    if (confirm('确定删除这个词语吗？')) {
      await materialsApi.deleteWord(id);
      loadWords(selectedUnit!.id, selectedCustomDirectory?.id);
    }
  };

  const handleBatchDelete = async () => {
    if (selectedWordIds.size === 0) {
      alert('请选择要删除的词语');
      return;
    }
    if (confirm(`确定删除选中的 ${selectedWordIds.size} 个词语吗？`)) {
      await materialsApi.batchDeleteWords(Array.from(selectedWordIds));
      setSelectedWordIds(new Set());
      loadWords(selectedUnit!.id, selectedCustomDirectory?.id);
    }
  };

  const isEnglish = (text: string) => {
    return /^[a-zA-Z\s\-\']+$/.test(text.trim());
  };
  
  const containsChinese = (text: string) => {
    return /[\u4e00-\u9fa5]/.test(text);
  };

  const parseImportLine = (line: string) => {
    const trimmedLine = line.trim();
    
    let word = '';
    let phonetic = '';
    let meaning = '';
    let groupWords = '';
    
    if (!trimmedLine) {
      return { word, phonetic, meaning, groupWords };
    }
    
    const chineseWithPinyinMatch = trimmedLine.match(/^([\u4e00-\u9fa5]+)\s*\(([^)]+)\)\s*(.+)?/);
    if (chineseWithPinyinMatch) {
      word = chineseWithPinyinMatch[1].trim();
      phonetic = chineseWithPinyinMatch[2].trim();
      groupWords = chineseWithPinyinMatch[3] ? chineseWithPinyinMatch[3].trim() : '';
      return { word, phonetic, meaning, groupWords };
    }
    
    const parts = trimmedLine.split(/[\t,，]/);
    const trimmedParts = parts.map(p => p.trim()).filter(p => p);
    
    if (trimmedParts.length === 0) {
      return { word, phonetic, meaning, groupWords };
    }
    
    if (trimmedParts.length === 1) {
      const part = trimmedParts[0];
      if (isEnglish(part)) {
        word = part;
      } else {
        const englishMatch = part.match(/^([a-zA-Z\s\-\']+)/);
        const chineseMatch = part.match(/([\u4e00-\u9fa5]+.*)/);
        
        if (englishMatch && chineseMatch) {
          word = englishMatch[1].trim();
          meaning = chineseMatch[1].trim();
        } else if (containsChinese(part)) {
          word = part;
        } else {
          word = part;
        }
      }
      return { word, phonetic, meaning, groupWords };
    } else if (trimmedParts.length === 2) {
      const first = trimmedParts[0];
      const second = trimmedParts[1];
      
      if (isEnglish(first) && containsChinese(second)) {
        word = first;
        meaning = second;
      } else if (isEnglish(first) && isEnglish(second)) {
        word = first;
        phonetic = second;
      } else if (containsChinese(first) && !containsChinese(second)) {
        word = first;
        phonetic = second;
      } else {
        word = first;
        meaning = second;
      }
      return { word, phonetic, meaning, groupWords };
    } else {
      word = trimmedParts[0];
      if (isEnglish(trimmedParts[1])) {
        phonetic = trimmedParts[1];
        meaning = trimmedParts.slice(2).join(' ');
      } else if (containsChinese(word) && !containsChinese(trimmedParts[1])) {
        phonetic = trimmedParts[1];
        meaning = trimmedParts.slice(2).join(' ');
      } else {
        meaning = trimmedParts.slice(1).join(' ');
      }
    }
    
    return { word, phonetic, meaning, groupWords };
  };

  const handleImportWords = async () => {
    if (!importText.trim() || !selectedUnit) return;
    
    const lines = importText.trim().split('\n');
    const items = lines.map(line => {
      const { word, phonetic, meaning, groupWords } = parseImportLine(line);
      return {
        word,
        phonetic,
        meaning,
        group_words: groupWords,
        unit_id: selectedUnit.id,
        directory_id: selectedCustomDirectory?.id || null,
        grade_id: selectedGrade,
        subject_id: selectedSubject,
        version_id: selectedVersion || null,
      };
    }).filter(item => item.word);
    
    const response = await materialsApi.batchImportWords(items);
    if (response.success) {
      setImportText('');
      setShowImportModal(false);
      loadWords(selectedUnit.id, selectedCustomDirectory?.id);
      alert(response.message);
    } else {
      alert(response.message);
    }
  };

  const toggleSelectWord = (id: number) => {
    const newSelected = new Set(selectedWordIds);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedWordIds(newSelected);
  };

  const selectAllWords = () => {
    if (selectedWordIds.size === words.length) {
      setSelectedWordIds(new Set());
    } else {
      setSelectedWordIds(new Set(words.map(w => w.id)));
    }
  };

  const filteredWords = words.filter(w => 
    w.word.toLowerCase().includes(searchTerm.toLowerCase()) ||
    w.meaning?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="w-screen h-screen flex flex-col bg-slate-900">
      <header className="bg-slate-800 border-b border-slate-700 px-4 py-3 flex items-center justify-between">
        <button
          onClick={() => navigate('/admin')}
          className="flex items-center gap-2 text-slate-300 hover:text-white transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">返回</span>
        </button>
        
        <h1 className="font-bold text-white">资料管理</h1>
        
        <div className="flex items-center gap-3">
          {selectedUnit && (
            <button
              onClick={handleBatchDelete}
              disabled={selectedWordIds.size === 0}
              className="flex items-center gap-2 px-4 py-2 bg-red-500/20 text-red-400 rounded-lg hover:bg-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
            >
              <Trash2 className="w-4 h-4" />
              <span className="hidden sm:inline">批量删除</span>
            </button>
          )}
          {selectedUnit && (
            <button
              onClick={() => setShowImportModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-green-500/20 text-green-400 rounded-lg hover:bg-green-500/30 transition-all"
            >
              <Upload className="w-4 h-4" />
              <span className="hidden sm:inline">批量导入</span>
            </button>
          )}
          {selectedUnit && (
            <button
              onClick={() => setShowAddWordModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">添加词语</span>
            </button>
          )}
        </div>
      </header>

      <div className="flex-1 flex overflow-hidden">
        <div className="w-64 bg-slate-800 border-r border-slate-700 p-4 overflow-auto">
          <div className="space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-slate-400">年级</label>
                <button
                  onClick={() => setShowAddGradeModal(true)}
                  className="w-6 h-6 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center justify-center transition-all"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedGrade || ''}
                  onChange={(e) => handleGradeChange(parseInt(e.target.value))}
                  className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择年级</option>
                  {grades.map((grade) => (
                    <option key={grade.id} value={grade.id}>
                      {grade.name}
                    </option>
                  ))}
                </select>
                {selectedGrade && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingItem({ type: 'grade', item: grades.find(g => g.id === Number(selectedGrade))! })}
                      className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 rounded transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem('grade', grades.find(g => g.id === Number(selectedGrade))! )}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-slate-400">学科</label>
                <button
                  onClick={() => setShowAddSubjectModal(true)}
                  className="w-6 h-6 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center justify-center transition-all"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedSubject || ''}
                  onChange={(e) => handleSubjectChange(parseInt(e.target.value))}
                  className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择学科</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name}
                    </option>
                  ))}
                </select>
                {selectedSubject && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingItem({ type: 'subject', item: subjects.find(s => s.id === Number(selectedSubject))! })}
                      className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 rounded transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem('subject', subjects.find(s => s.id === Number(selectedSubject))! )}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-slate-400">版本</label>
                <button
                  onClick={() => setShowAddVersionModal(true)}
                  className="w-6 h-6 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center justify-center transition-all"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedVersion || ''}
                  onChange={(e) => handleVersionChange(parseInt(e.target.value))}
                  className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择版本</option>
                  {versions.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.name}
                    </option>
                  ))}
                </select>
                {selectedVersion && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingItem({ type: 'version', item: versions.find(v => v.id === selectedVersion)! })}
                      className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 rounded transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem('version', versions.find(v => v.id === selectedVersion)! )}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-slate-400">单元</label>
                <button
                  onClick={() => setShowAddUnitModal(true)}
                  className="w-6 h-6 bg-blue-500 text-white rounded-md hover:bg-blue-600 flex items-center justify-center transition-all"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedUnit?.id || ''}
                  onChange={(e) => {
                    const unitId = parseInt(e.target.value);
                    if (unitId) {
                      const unit = units.find(u => u.id === unitId);
                      if (unit) handleUnitSelect(unit);
                    } else {
                      setSelectedUnit(null);
                      setSelectedCustomDirectory(null);
                      setWords([]);
                    }
                  }}
                  className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">请选择单元</option>
                  {units.map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name} ({unit.word_count || 0}词)
                    </option>
                  ))}
                </select>
                {selectedUnit && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingItem({ type: 'unit', item: units.find(u => u.id === selectedUnit.id)! })}
                      className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 rounded transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem('unit', units.find(u => u.id === selectedUnit.id)! )}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-sm font-medium text-slate-400">自定义目录</label>
                <button
                  onClick={() => setShowAddCustomDirectoryModal(true)}
                  disabled={!selectedUnit}
                  className="w-6 h-6 bg-purple-500 text-white rounded-md hover:bg-purple-600 flex items-center justify-center transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <div className="flex items-center gap-2">
                <select
                  value={selectedCustomDirectory?.id || ''}
                  onChange={(e) => {
                    const dirId = parseInt(e.target.value);
                    if (dirId) {
                      const directory = customDirectories.find(d => d.id === dirId && d.unit_id === selectedUnit?.id);
                      if (directory) handleCustomDirectorySelect(directory);
                    } else {
                      setSelectedCustomDirectory(null);
                      if (selectedUnit) loadWords(selectedUnit.id, undefined);
                    }
                  }}
                  disabled={!selectedUnit}
                  className="flex-1 px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50"
                >
                  <option value="">全部词语</option>
                  {customDirectories.filter(d => d.unit_id === selectedUnit?.id).map((directory) => (
                    <option key={directory.id} value={directory.id}>
                      {directory.name}
                    </option>
                  ))}
                </select>
                {selectedCustomDirectory && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => setEditingItem({ type: 'customDirectory', item: customDirectories.find(d => d.id === selectedCustomDirectory.id)! })}
                      className="p-2 text-blue-400 hover:text-blue-300 hover:bg-blue-500/20 rounded transition-all"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteItem('customDirectory', customDirectories.find(d => d.id === selectedCustomDirectory.id)! )}
                      className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 p-4 overflow-auto">
          {selectedUnit ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-white">
                  {selectedUnit.name} - 听写内容
                </h2>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="搜索词语..."
                    className="pl-10 pr-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {selectedWordIds.size > 0 && (
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <span>已选择 {selectedWordIds.size} 个词语</span>
                  <button onClick={selectAllWords} className="text-blue-400 hover:text-blue-300">
                    {selectedWordIds.size === words.length ? '取消全选' : '全选'}
                  </button>
                </div>
              )}

              <div className="bg-slate-800 rounded-xl border border-slate-700 overflow-hidden">
                <table className="w-full">
                  <thead>
                    <tr className="bg-slate-700">
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 w-10">
                        <input
                          type="checkbox"
                          checked={selectedWordIds.size === words.length && words.length > 0}
                          onChange={selectAllWords}
                          className="w-4 h-4 rounded"
                        />
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-400">词语</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-400">音标</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-400">释义</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-400">组词</th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-slate-400 w-24">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700">
                    {filteredWords.map((word) => (
                      <tr key={word.id} className="hover:bg-slate-700/50">
                        <td className="px-4 py-3">
                          <input
                            type="checkbox"
                            checked={selectedWordIds.has(word.id)}
                            onChange={() => toggleSelectWord(word.id)}
                            className="w-4 h-4 rounded"
                          />
                        </td>
                        <td className="px-4 py-3 text-white">{word.word}</td>
                        <td className="px-4 py-3 text-slate-400 text-sm">{word.phonetic || '-'}</td>
                        <td className="px-4 py-3 text-slate-400 text-sm">{word.meaning || '-'}</td>
                        <td className="px-4 py-3 text-slate-400 text-sm">{word.group_words || '-'}</td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => setEditingWord(word)}
                              className="p-1 text-blue-400 hover:text-blue-300"
                            >
                              <Edit2 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteWord(word.id)}
                              className="p-1 text-red-400 hover:text-red-300"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {filteredWords.length === 0 && (
                  <div className="p-8 text-center text-slate-500">
                    <BookOpen className="w-12 h-12 mx-auto mb-2" />
                    <p>暂无听写内容，点击右上角添加词语</p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center">
                <div className="w-20 h-20 bg-blue-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FolderOpen className="w-10 h-10 text-blue-500" />
                </div>
                <h3 className="text-xl font-semibold text-white mb-2">选择单元开始管理</h3>
                <p className="text-slate-400 mb-6">请从左侧选择一个单元，然后在右侧添加和管理听写内容</p>
                
                <div className="grid grid-cols-3 gap-4 max-w-md mx-auto">
                  <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                    <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Plus className="w-5 h-5 text-blue-400" />
                    </div>
                    <p className="text-sm text-slate-300">添加年级</p>
                  </div>
                  <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                    <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Plus className="w-5 h-5 text-green-400" />
                    </div>
                    <p className="text-sm text-slate-300">添加单元</p>
                  </div>
                  <div className="p-4 bg-slate-800 rounded-xl border border-slate-700">
                    <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-2">
                      <Plus className="w-5 h-5 text-purple-400" />
                    </div>
                    <p className="text-sm text-slate-300">添加词语</p>
                  </div>
                </div>
                
                <p className="text-slate-500 text-sm mt-6">提示：每个层级名称旁都有 + 按钮可添加新资料</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {showAddWordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md mx-4 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">添加词语</h3>
              <button
                onClick={() => setShowAddWordModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">词语 *</label>
                <input
                  type="text"
                  value={newWord.word}
                  onChange={(e) => setNewWord({ ...newWord, word: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">音标</label>
                <input
                  type="text"
                  value={newWord.phonetic}
                  onChange={(e) => setNewWord({ ...newWord, phonetic: e.target.value })}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">释义</label>
                <textarea
                  value={newWord.meaning}
                  onChange={(e) => setNewWord({ ...newWord, meaning: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddWordModal(false)}
                className="flex-1 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleAddWord}
                className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddUnitModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md mx-4 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">添加单元</h3>
              <button
                onClick={() => setShowAddUnitModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">单元名称 *</label>
                <input
                  type="text"
                  value={newUnit}
                  onChange={(e) => setNewUnit(e.target.value)}
                  placeholder="如：Unit 1 或 第一单元"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddUnitModal(false)}
                className="flex-1 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleAddUnit}
                className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddVersionModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md mx-4 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">添加版本</h3>
              <button
                onClick={() => setShowAddVersionModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">版本名称 *</label>
                <input
                  type="text"
                  value={newVersion}
                  onChange={(e) => setNewVersion(e.target.value)}
                  placeholder="如：人教部编版、译林版"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddVersionModal(false)}
                className="flex-1 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleAddVersion}
                className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddSubjectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md mx-4 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">添加学科</h3>
              <button
                onClick={() => setShowAddSubjectModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">学科名称 *</label>
                <input
                  type="text"
                  value={newSubject}
                  onChange={(e) => setNewSubject(e.target.value)}
                  placeholder="如：英语、语文"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddSubjectModal(false)}
                className="flex-1 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleAddSubject}
                className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddGradeModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md mx-4 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">添加年级</h3>
              <button
                onClick={() => setShowAddGradeModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">年级名称 *</label>
                <input
                  type="text"
                  value={newGrade}
                  onChange={(e) => setNewGrade(e.target.value)}
                  placeholder="如：一年级、初一"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddGradeModal(false)}
                className="flex-1 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleAddGrade}
                className="flex-1 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-all"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}

      {showAddCustomDirectoryModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-md mx-4 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">添加自定义目录</h3>
              <button
                onClick={() => setShowAddCustomDirectoryModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">目录名称 *</label>
                <input
                  type="text"
                  value={newCustomDirectory.name}
                  onChange={(e) => setNewCustomDirectory({ ...newCustomDirectory, name: e.target.value })}
                  placeholder="如：高频词汇"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">描述（可选）</label>
                <textarea
                  value={newCustomDirectory.description}
                  onChange={(e) => setNewCustomDirectory({ ...newCustomDirectory, description: e.target.value })}
                  placeholder="目录描述"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500"
                  rows={3}
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowAddCustomDirectoryModal(false)}
                className="flex-1 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleAddCustomDirectory}
                className="flex-1 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 transition-all"
              >
                添加
              </button>
            </div>
          </div>
        </div>
      )}

      {showImportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-slate-800 rounded-xl p-6 w-full max-w-lg mx-4 border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-white">批量导入词语</h3>
              <button
                onClick={() => setShowImportModal(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">目标目录</label>
                <select
                  value={selectedCustomDirectory?.id || ''}
                  onChange={(e) => {
                    const dirId = parseInt(e.target.value);
                    const directory = customDirectories.find(d => d.id === dirId);
                    setSelectedCustomDirectory(directory || null);
                  }}
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">单元根目录</option>
                  {customDirectories.filter(d => d.unit_id === selectedUnit?.id).map((directory) => (
                    <option key={directory.id} value={directory.id}>
                      {directory.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-2">导入内容</label>
                <textarea
                  value={importText}
                  onChange={(e) => setImportText(e.target.value)}
                  placeholder="每行一个词语，支持格式：&#10;apple 苹果&#10;apple /ˈæpl/ 苹果&#10;奇观 (qí guān)&#10;潮 (cháo) 潮水、浪潮、观潮"
                  className="w-full px-4 py-2 bg-slate-700 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  rows={10}
                />
              </div>
            </div>
            
            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowImportModal(false)}
                className="flex-1 py-2 bg-slate-700 text-slate-300 rounded-lg hover:bg-slate-600 transition-all"
              >
                取消
              </button>
              <button
                onClick={handleImportWords}
                className="flex-1 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-all"
              >
                导入
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
