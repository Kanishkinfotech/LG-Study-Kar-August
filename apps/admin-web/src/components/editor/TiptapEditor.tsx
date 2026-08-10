import React, { useState, useEffect } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import Table from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import Image from '@tiptap/extension-image';
import Highlight from '@tiptap/extension-highlight';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import Placeholder from '@tiptap/extension-placeholder';

import {
  Bold,
  Italic,
  Underline as UnderlineIcon,
  Strikethrough,
  Heading2,
  Heading3,
  Heading4,
  List,
  ListOrdered,
  Quote,
  Minus,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  Link as LinkIcon,
  Unlink,
  Table as TableIcon,
  Image as ImageIcon,
  Highlighter,
  Subscript as SubIcon,
  Superscript as SuperIcon,
  RotateCcw,
  RotateCw,
  Maximize2,
  Minimize2,
  Eraser,
  AlertTriangle,
  Sparkles,
  Bookmark,
  BookOpen,
  Calendar,
  UserCheck,
  Scale,
  BarChart3,
  History,
  Link2,
} from 'lucide-react';
import { Button, Input, FormField } from '@study-karnataka/ui';

interface TiptapEditorProps {
  content?: any;
  onChange?: (json: any, plainText: string) => void;
  placeholder?: string;
  readOnly?: boolean;
  language?: 'en' | 'kn';
}

const CALLOUT_TYPES = [
  { id: 'IMPORTANT_POINT', labelEn: 'Important Point', labelKn: 'ಮುಖ್ಯ ಪ್ರಮೇಯ / ವಿಷಯ', icon: AlertTriangle, bg: 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 text-amber-900 dark:text-amber-200' },
  { id: 'EXAM_TIP', labelEn: 'Exam Tip', labelKn: 'ಪರೀಕ್ಷಾ ಸಲಹೆ', icon: Sparkles, bg: 'bg-blue-50 dark:bg-blue-950/40 border-blue-300 text-blue-900 dark:text-blue-200' },
  { id: 'REMEMBER', labelEn: 'Remember', labelKn: 'ನೆನಪಿಡಿ', icon: Bookmark, bg: 'bg-purple-50 dark:bg-purple-950/40 border-purple-300 text-purple-900 dark:text-purple-200' },
  { id: 'DEFINITION', labelEn: 'Definition', labelKn: 'ವ್ಯಾಖ್ಯಾನ', icon: BookOpen, bg: 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 text-emerald-900 dark:text-emerald-200' },
  { id: 'IMPORTANT_DATE', labelEn: 'Important Date', labelKn: 'ಪ್ರಮುಖ ದಿನಾಂಕ / ವರ್ಷ', icon: Calendar, bg: 'bg-rose-50 dark:bg-rose-950/40 border-rose-300 text-rose-900 dark:text-rose-200' },
  { id: 'IMPORTANT_PERSON', labelEn: 'Important Person', labelKn: 'ಪ್ರಮುಖ ವ್ಯಕ್ತಿ', icon: UserCheck, bg: 'bg-cyan-50 dark:bg-cyan-950/40 border-cyan-300 text-cyan-900 dark:text-cyan-200' },
  { id: 'CONSTITUTIONAL_PROVISION', labelEn: 'Constitutional Provision', labelKn: 'ಸಂವಿಧಾನಾತ್ಮಕ ವಿಧಿ / ನಿಯಮ', icon: Scale, bg: 'bg-indigo-50 dark:bg-indigo-950/40 border-indigo-300 text-indigo-900 dark:text-indigo-200' },
  { id: 'DATA_STATISTIC', labelEn: 'Data / Statistic', labelKn: 'ಅಂಕಿಅಂಶ / ಮಾಹಿತಿ', icon: BarChart3, bg: 'bg-slate-100 dark:bg-slate-800 border-slate-300 text-slate-900 dark:text-slate-200' },
  { id: 'PYQ_REFERENCE', labelEn: 'PYQ Reference', labelKn: 'ಹಿಂದಿನ ಪರೀಕ್ಷಾ ಪ್ರಶ್ನೆ (PYQ)', icon: History, bg: 'bg-orange-50 dark:bg-orange-950/40 border-orange-300 text-orange-900 dark:text-orange-200' },
  { id: 'RELATED_TOPIC', labelEn: 'Related Topic', labelKn: 'ಸಂಬಂಧಿತ ವಿಷಯ', icon: Link2, bg: 'bg-teal-50 dark:bg-teal-950/40 border-teal-300 text-teal-900 dark:text-teal-200' },
];

export const TiptapEditor: React.FC<TiptapEditorProps> = ({
  content,
  onChange,
  placeholder = 'Write structured study content here...',
  readOnly = false,
  language = 'en',
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [showImageModal, setShowImageModal] = useState(false);
  const [imageUrl, setImageUrl] = useState('');
  const [imageAlt, setImageAlt] = useState('');

  const editor = useEditor({
    editable: !readOnly,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3, 4] },
      }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      Link.configure({ openOnClick: false, HTMLAttributes: { rel: 'noopener noreferrer' } }),
      Table.configure({ resizable: true }),
      TableRow,
      TableHeader,
      TableCell,
      Image.configure({ inline: true }),
      Highlight.configure({ multicolor: true }),
      Subscript,
      Superscript,
      Placeholder.configure({ placeholder }),
    ],
    content: content || '',
    onUpdate: ({ editor }: { editor: any }) => {
      if (onChange) {
        const json = editor.getJSON();
        const text = editor.getText();
        onChange(json, text);
      }
    },
  });

  useEffect(() => {
    if (editor && content !== undefined) {
      const currentJson = JSON.stringify(editor.getJSON());
      const newJson = JSON.stringify(content);
      if (currentJson !== newJson) {
        editor.commands.setContent(content || '');
      }
    }
  }, [content, editor]);

  if (!editor) {
    return <div className="p-4 border rounded bg-slate-50 animate-pulse text-sm text-slate-500">Initializing Study Karnataka Editor...</div>;
  }

  // Sanitized Link submit handler
  const handleLinkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!linkUrl.trim()) {
      editor.chain().focus().extendMarkRange('link').unsetLink().run();
    } else {
      let safeUrl = linkUrl.trim();
      if (/^(javascript|data|file):/i.test(safeUrl)) {
        alert('Invalid link protocol. Only http, https, and mailto URLs are allowed.');
        return;
      }
      if (!/^(https?:\/\/|mailto:|\/)/i.test(safeUrl)) {
        safeUrl = `https://${safeUrl}`;
      }
      editor.chain().focus().extendMarkRange('link').setLink({ href: safeUrl }).run();
    }
    setShowLinkModal(false);
    setLinkUrl('');
  };

  // Sanitized Image submit handler
  const handleImageSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl.trim()) return;

    let safeSrc = imageUrl.trim();
    if (/^(javascript|data|file):/i.test(safeSrc)) {
      alert('Invalid image protocol. Only https or http image URLs are allowed.');
      return;
    }
    if (!imageAlt.trim()) {
      alert('Alt Text is required for accessible image publishing.');
      return;
    }

    editor.chain().focus().setImage({ src: safeSrc, alt: imageAlt.trim() }).run();
    setShowImageModal(false);
    setImageUrl('');
    setImageAlt('');
  };

  const insertCalloutBlock = (callout: typeof CALLOUT_TYPES[0]) => {
    const title = language === 'kn' ? callout.labelKn : callout.labelEn;
    const calloutHtml = `<blockquote class="my-3 p-3.5 border-l-4 rounded-r shadow-sm ${callout.bg}">
      <strong className="flex items-center gap-2 font-semibold mb-1 text-sm">📌 ${title}</strong>
      <p className="text-sm m-0">Write ${callout.labelEn.toLowerCase()} detail here...</p>
    </blockquote>`;
    editor.chain().focus().insertContent(calloutHtml).run();
  };

  const wordCount = editor.getText().trim().split(/\s+/).filter(Boolean).length;
  const charCount = editor.getText().length;
  const readingTime = Math.max(1, Math.ceil(wordCount / 200));

  return (
    <div className={`border rounded-lg bg-white dark:bg-slate-900 shadow-sm flex flex-col ${isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''}`}>
      {/* Editor Toolbar */}
      {!readOnly && (
        <div className="p-2 border-b bg-slate-50 dark:bg-slate-800/80 flex flex-wrap items-center gap-1 text-xs">
          {/* History */}
          <div className="flex items-center border-r pr-1.5 space-x-0.5">
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
              title="Undo (Ctrl+Z)"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 disabled:opacity-40"
              title="Redo (Ctrl+Y)"
            >
              <RotateCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Typography Headings */}
          <div className="flex items-center border-r pr-1.5 space-x-0.5">
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('heading', { level: 2 }) ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Heading 2 (H2)"
            >
              <Heading2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('heading', { level: 3 }) ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Heading 3 (H3)"
            >
              <Heading3 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHeading({ level: 4 }).run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('heading', { level: 4 }) ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Heading 4 (H4)"
            >
              <Heading4 className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Text Formatting */}
          <div className="flex items-center border-r pr-1.5 space-x-0.5">
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('bold') ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Bold"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('italic') ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Italic"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('underline') ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Underline"
            >
              <UnderlineIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleStrike().run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('strike') ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Strikethrough"
            >
              <Strikethrough className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleHighlight().run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('highlight') ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Highlight"
            >
              <Highlighter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleSubscript().run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('subscript') ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Subscript"
            >
              <SubIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleSuperscript().run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('superscript') ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Superscript"
            >
              <SuperIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Alignment */}
          <div className="flex items-center border-r pr-1.5 space-x-0.5">
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign('left').run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive({ textAlign: 'left' }) ? 'bg-amber-100 text-amber-800' : ''}`}
              title="Align Left"
            >
              <AlignLeft className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign('center').run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive({ textAlign: 'center' }) ? 'bg-amber-100 text-amber-800' : ''}`}
              title="Align Center"
            >
              <AlignCenter className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign('right').run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive({ textAlign: 'right' }) ? 'bg-amber-100 text-amber-800' : ''}`}
              title="Align Right"
            >
              <AlignRight className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setTextAlign('justify').run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive({ textAlign: 'justify' }) ? 'bg-amber-100 text-amber-800' : ''}`}
              title="Justify"
            >
              <AlignJustify className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Lists & Blocks */}
          <div className="flex items-center border-r pr-1.5 space-x-0.5">
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('bulletList') ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Bullet List"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('orderedList') ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Numbered List"
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('blockquote') ? 'bg-amber-100 text-amber-800 font-semibold' : ''}`}
              title="Blockquote"
            >
              <Quote className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().setHorizontalRule().run()}
              className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
              title="Horizontal Rule"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Inserts: Link, Image, Table */}
          <div className="flex items-center border-r pr-1.5 space-x-0.5">
            <button
              type="button"
              onClick={() => {
                setLinkUrl(editor.getAttributes('link').href || '');
                setShowLinkModal(true);
              }}
              className={`p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 ${editor.isActive('link') ? 'bg-amber-100 text-amber-800' : ''}`}
              title="Insert / Edit Link"
            >
              <LinkIcon className="w-3.5 h-3.5" />
            </button>
            {editor.isActive('link') && (
              <button
                type="button"
                onClick={() => editor.chain().focus().unsetLink().run()}
                className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-rose-600"
                title="Remove Link"
              >
                <Unlink className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowImageModal(true)}
              className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
              title="Insert Image URL"
            >
              <ImageIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run()}
              className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700"
              title="Insert Table (3x3)"
            >
              <TableIcon className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Exam Custom Callout Block Dropdown */}
          <div className="flex items-center border-r pr-1.5">
            <select
              onChange={(e) => {
                const selected = CALLOUT_TYPES.find((c) => c.id === e.target.value);
                if (selected) insertCalloutBlock(selected);
                e.target.value = '';
              }}
              className="text-xs bg-white dark:bg-slate-800 border rounded px-2 py-1 text-slate-700 dark:text-slate-200 focus:ring-1 focus:ring-amber-500"
            >
              <option value="">+ Add Exam Callout Block...</option>
              {CALLOUT_TYPES.map((callout) => (
                <option key={callout.id} value={callout.id}>
                  {language === 'kn' ? callout.labelKn : callout.labelEn}
                </option>
              ))}
            </select>
          </div>

          {/* Clear & Fullscreen */}
          <div className="flex items-center space-x-0.5 ml-auto">
            <button
              type="button"
              onClick={() => editor.chain().focus().clearNodes().unsetAllMarks().run()}
              className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-500"
              title="Clear Formatting"
            >
              <Eraser className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-1.5 rounded hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen Editor'}
            >
              {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>
      )}

      {/* Editor Main Content Area */}
      <div className={`p-4 overflow-y-auto flex-1 prose prose-sm max-w-none dark:prose-invert ${language === 'kn' ? 'font-kannada' : ''}`}>
        <EditorContent editor={editor} className="min-h-[260px] outline-none" />
      </div>

      {/* Editor Footer / Word Count Bar */}
      <div className="px-4 py-2 border-t bg-slate-50 dark:bg-slate-800/80 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center space-x-4">
          <span>{wordCount} Words</span>
          <span>{charCount} Characters</span>
          <span>~{readingTime} Min Read</span>
        </div>
        <div className="text-[11px] italic">
          {language === 'kn' ? 'ಕರ್ನಾಟಕ ಪರೀಕ್ಷಾ ಮಾದರಿಯ ಸಮಗ್ರ ಲೇಖನ ಸಂಪಾದಕ' : 'Study Karnataka Structured Content Editor'}
        </div>
      </div>

      {/* Link Insertion Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleLinkSubmit} className="bg-white dark:bg-slate-900 border rounded-xl p-5 w-full max-w-md shadow-xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Insert / Edit Link</h3>
            <FormField label="URL Address (https://...)">
              <Input
                value={linkUrl}
                onChange={(e) => setLinkUrl(e.target.value)}
                placeholder="https://example.com"
                autoFocus
              />
            </FormField>
            <div className="flex justify-end space-x-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowLinkModal(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Apply Link
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Image Insertion Modal */}
      {showImageModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-xs flex items-center justify-center p-4">
          <form onSubmit={handleImageSubmit} className="bg-white dark:bg-slate-900 border rounded-xl p-5 w-full max-w-md shadow-xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">Insert Image URL</h3>
            <FormField label="Image HTTPS URL">
              <Input
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://images.studykarnataka.com/map.jpg"
                autoFocus
              />
            </FormField>
            <FormField label="Alt Text (Required for accessibility)">
              <Input
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                placeholder="Map of Karnataka River Basins"
              />
            </FormField>
            <div className="flex justify-end space-x-2 pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setShowImageModal(false)}>
                Cancel
              </Button>
              <Button type="submit" size="sm">
                Insert Image
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
