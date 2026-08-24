import React, { useState } from 'react';
import { X, CheckCircle2, Languages, Sparkles } from 'lucide-react';
import { McqQuestion } from '@study-karnataka/shared-types';

export interface McqPreviewModalProps {
  question: McqQuestion;
  onClose: () => void;
}

export const McqPreviewModal: React.FC<McqPreviewModalProps> = ({ question, onClose }) => {
  const [langMode, setLangMode] = useState<'bilingual' | 'en' | 'kn'>('bilingual');

  const getDifficultyBadge = (diff: string) => {
    switch (diff) {
      case 'EASY':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">Easy</span>;
      case 'MEDIUM':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">Medium</span>;
      case 'HARD':
        return <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-100 text-rose-800">Hard</span>;
      default:
        return null;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'APPROVED':
        return <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-emerald-600 text-white">Approved</span>;
      case 'REVIEW_PENDING':
        return <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-amber-500 text-white">Review Pending</span>;
      case 'CHANGES_REQUESTED':
        return <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-rose-600 text-white">Changes Requested</span>;
      case 'ARCHIVED':
        return <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-600 text-white">Archived</span>;
      default:
        return <span className="px-2.5 py-0.5 rounded-md text-xs font-bold bg-slate-200 text-slate-700">Draft</span>;
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div className="flex items-center gap-3">
            <span className="font-mono font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-lg text-sm">
              {question.code}
            </span>
            {getStatusBadge(question.status)}
            {getDifficultyBadge(question.difficulty)}
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Language Switcher Bar */}
        <div className="px-6 py-3 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
          <div className="text-xs text-slate-500 font-medium">Admin Authorized Preview</div>
          <div className="flex items-center gap-1 bg-slate-200/70 p-1 rounded-lg">
            <Languages className="w-4 h-4 text-slate-500 ml-2 mr-1" />
            <button
              onClick={() => setLangMode('bilingual')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                langMode === 'bilingual' ? 'bg-indigo-600 text-white' : 'text-slate-700'
              }`}
            >
              Bilingual
            </button>
            <button
              onClick={() => setLangMode('en')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                langMode === 'en' ? 'bg-indigo-600 text-white' : 'text-slate-700'
              }`}
            >
              English
            </button>
            <button
              onClick={() => setLangMode('kn')}
              className={`px-3 py-1 text-xs font-medium rounded-md transition-colors ${
                langMode === 'kn' ? 'bg-indigo-600 text-white' : 'text-slate-700'
              }`}
            >
              ಕನ್ನಡ
            </button>
          </div>
        </div>

        {/* Question Details Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-slate-900 flex-1">
          {/* Question Stems */}
          <div className="space-y-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
            {(langMode === 'bilingual' || langMode === 'en') && (
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  English Question
                </span>
                <div
                  className="text-base font-semibold text-slate-900 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: question.questionTextEn || '<i>No English question stem provided</i>' }}
                />
              </div>
            )}

            {(langMode === 'bilingual' || langMode === 'kn') && (
              <div className={langMode === 'bilingual' ? 'pt-3 border-t border-slate-200' : ''}>
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Kannada Question (ಕನ್ನಡ)
                </span>
                <div
                  className="text-base font-medium text-slate-800 leading-relaxed font-kannada"
                  dangerouslySetInnerHTML={{ __html: question.questionTextKn || '<i>ಕನ್ನಡ ಪ್ರಶ್ನೆ ಲಭ್ಯವಿಲ್ಲ</i>' }}
                />
              </div>
            )}
          </div>

          {/* Options Grid */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">Options (A, B, C, D)</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                { key: 'A', en: question.optionA_En, kn: question.optionA_Kn },
                { key: 'B', en: question.optionB_En, kn: question.optionB_Kn },
                { key: 'C', en: question.optionC_En, kn: question.optionC_Kn },
                { key: 'D', en: question.optionD_En, kn: question.optionD_Kn },
              ].map((opt) => {
                const isCorrect = question.correctOption === opt.key;
                return (
                  <div
                    key={opt.key}
                    className={`p-3.5 rounded-xl border flex items-start gap-3 transition-colors ${
                      isCorrect
                        ? 'bg-emerald-50 border-emerald-300 ring-2 ring-emerald-500/20'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${
                        isCorrect ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {opt.key}
                    </span>
                    <div className="flex-1 space-y-1 text-sm">
                      {(langMode === 'bilingual' || langMode === 'en') && (
                        <div className={isCorrect ? 'font-semibold text-emerald-950' : 'text-slate-800'}>
                          {opt.en || <span className="text-slate-400 italic">Empty</span>}
                        </div>
                      )}
                      {(langMode === 'bilingual' || langMode === 'kn') && (
                        <div className={`font-kannada text-xs ${isCorrect ? 'text-emerald-800' : 'text-slate-600'}`}>
                          {opt.kn || <span className="text-slate-400 italic">ಖಾಲಿ</span>}
                        </div>
                      )}
                    </div>
                    {isCorrect && (
                      <div className="flex items-center gap-1 text-xs font-bold text-emerald-700 shrink-0 bg-emerald-100 px-2 py-0.5 rounded">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Correct
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Explanations */}
          {(question.explanationEn || question.explanationKn) && (
            <div className="bg-indigo-50/60 rounded-xl p-4 border border-indigo-100 space-y-2">
              <span className="font-bold flex items-center gap-1.5 text-xs uppercase tracking-wider text-indigo-700">
                <Sparkles className="w-4 h-4 text-indigo-600" /> Answer Explanation
              </span>
              {(langMode === 'bilingual' || langMode === 'en') && question.explanationEn && (
                <div
                  className="text-xs text-indigo-950 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: question.explanationEn }}
                />
              )}
              {(langMode === 'bilingual' || langMode === 'kn') && question.explanationKn && (
                <div
                  className="text-xs font-kannada text-slate-700 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: question.explanationKn }}
                />
              )}
            </div>
          )}

          {/* Taxonomy & PYQ Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-slate-100 text-xs">
            <div className="space-y-1">
              <span className="font-bold text-slate-500 block">Academic Taxonomy:</span>
              <div className="text-slate-800">
                {question.categoryNameEn || 'Uncategorized'} ➔ {question.subcategoryNameEn || 'None'}
              </div>
              {question.topicNameEn && (
                <div className="text-slate-600">Topic: {question.topicNameEn}</div>
              )}
            </div>

            <div className="space-y-1">
              <span className="font-bold text-slate-500 block">Scoring & Source Metadata:</span>
              <div className="text-slate-800">
                Marks: +{Number(question.positiveMarks)} / -{Number(question.negativeMarks)}
              </div>
              {question.isPyq && (
                <div className="text-indigo-700 font-semibold">
                  PYQ: {question.pyqExamName || 'Competitive Exam'} ({question.pyqYear || 'N/A'})
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
