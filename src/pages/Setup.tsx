import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/useStore';
import { materialsApi, settingsApi } from '../api/client';
import { ChevronRight, CheckCircle } from 'lucide-react';
import { Grade, Subject, Version } from '../api/client';

export default function Setup() {
  const [step, setStep] = useState(1);
  const [gradeId, setGradeId] = useState<number | null>(null);
  const [subjectId, setSubjectId] = useState<number | null>(null);
  const [versionId, setVersionId] = useState<number | null>(null);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [versions, setVersions] = useState<Version[]>([]);
  
  const navigate = useNavigate();
  const setUserSettings = useStore((state) => state.setUserSettings);
  const setCurrentGrade = useStore((state) => state.setCurrentGrade);
  const setCurrentSubject = useStore((state) => state.setCurrentSubject);

  useEffect(() => {
    loadGrades();
    loadSubjects();
    loadVersions();
  }, []);

  const loadGrades = async () => {
    const response = await materialsApi.getGrades();
    if (response.success) {
      setGrades(response.data || []);
    }
  };

  const loadSubjects = async () => {
    const response = await materialsApi.getSubjects();
    if (response.success) {
      setSubjects(response.data || []);
    }
  };

  const loadVersions = async () => {
    const response = await materialsApi.getVersions();
    if (response.success) {
      setVersions(response.data || []);
    }
  };

  const handleNext = () => {
    if (step < 3) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    await settingsApi.updateUserSettings({
      grade_id: gradeId,
      subject_id: subjectId,
    });
    
    setUserSettings({ grade_id: gradeId, subject_id: subjectId });
    setCurrentGrade(grades.find(g => g.id === gradeId) || null);
    setCurrentSubject(subjects.find(s => s.id === subjectId) || null);
    
    navigate('/');
  };

  return (
    <div className="w-screen h-screen flex flex-col bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-lg">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-800 mb-2">首次配置</h1>
            <p className="text-gray-500">请选择您的学习资料</p>
          </div>

          <div className="flex justify-center mb-8">
            {[1, 2, 3].map((s) => (
              <div key={s} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center font-medium transition-all ${
                    step >= s
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-400'
                  }`}
                >
                  {step > s ? <CheckCircle className="w-5 h-5" /> : s}
                </div>
                {s < 3 && (
                  <div
                    className={`w-16 h-1 mx-2 rounded-full ${
                      step > s ? 'bg-blue-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>

          <div className="bg-white rounded-2xl shadow-xl p-6">
            {step === 1 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-700 mb-4">选择年级</h2>
                <div className="grid grid-cols-3 gap-3">
                  {grades.map((grade) => (
                    <button
                      key={grade.id}
                      onClick={() => setGradeId(grade.id)}
                      className={`py-3 px-4 rounded-lg border-2 transition-all ${
                        gradeId === grade.id
                          ? 'border-blue-500 bg-blue-50 text-blue-600'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      {grade.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-700 mb-4">选择学科</h2>
                <div className="grid grid-cols-2 gap-3">
                  {subjects.map((subject) => (
                    <button
                      key={subject.id}
                      onClick={() => setSubjectId(subject.id)}
                      className={`py-3 px-4 rounded-lg border-2 transition-all ${
                        subjectId === subject.id
                          ? 'border-blue-500 bg-blue-50 text-blue-600'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      {subject.name}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-700 mb-4">选择教材版本</h2>
                <div className="grid grid-cols-2 gap-3">
                  {versions.map((version) => (
                    <button
                      key={version.id}
                      onClick={() => setVersionId(version.id)}
                      className={`py-3 px-4 rounded-lg border-2 transition-all ${
                        versionId === version.id
                          ? 'border-blue-500 bg-blue-50 text-blue-600'
                          : 'border-gray-200 hover:border-blue-300'
                      }`}
                    >
                      {version.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 mt-6">
            {step > 1 && (
              <button
                onClick={handleBack}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-medium rounded-lg hover:bg-gray-200 transition-all"
              >
                上一步
              </button>
            )}
            {step < 3 && (
              <button
                onClick={handleNext}
                disabled={step === 1 ? !gradeId : step === 2 ? !subjectId : !versionId}
                className="flex-1 py-3 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-medium rounded-lg hover:from-blue-600 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
              >
                下一步
                <ChevronRight className="w-5 h-5" />
              </button>
            )}
            {step === 3 && (
              <button
                onClick={handleSubmit}
                disabled={!versionId}
                className="flex-1 py-3 bg-gradient-to-r from-green-500 to-emerald-600 text-white font-medium rounded-lg hover:from-green-600 hover:to-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
              >
                完成配置
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}