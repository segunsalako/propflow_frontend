// Rich Text Editor Component
// src/components/common/RichTextEditor.tsx

import React, { useState, useRef, useCallback } from 'react';
import {
  Bold,
  Italic,
  Underline,
  Strikethrough,
  List,
  ListOrdered,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link2,
  Image,
  Code,
  Quote,
  Heading1,
  Heading2,
  Heading3,
  Undo,
  Redo,
  Minus,
  Type,
  Palette
} from 'lucide-react';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  maxHeight?: number;
  disabled?: boolean;
  toolbarOptions?: ('basic' | 'formatting' | 'lists' | 'alignment' | 'insert' | 'history')[];
  className?: string;
}

interface ToolbarButton {
  command: string;
  icon: React.ElementType;
  title: string;
  argument?: string;
}

const toolbarGroups: Record<string, ToolbarButton[]> = {
  basic: [
    { command: 'bold', icon: Bold, title: 'Bold (Ctrl+B)' },
    { command: 'italic', icon: Italic, title: 'Italic (Ctrl+I)' },
    { command: 'underline', icon: Underline, title: 'Underline (Ctrl+U)' },
    { command: 'strikeThrough', icon: Strikethrough, title: 'Strikethrough' }
  ],
  formatting: [
    { command: 'formatBlock', icon: Heading1, title: 'Heading 1', argument: 'h1' },
    { command: 'formatBlock', icon: Heading2, title: 'Heading 2', argument: 'h2' },
    { command: 'formatBlock', icon: Heading3, title: 'Heading 3', argument: 'h3' },
    { command: 'formatBlock', icon: Type, title: 'Paragraph', argument: 'p' }
  ],
  lists: [
    { command: 'insertUnorderedList', icon: List, title: 'Bullet List' },
    { command: 'insertOrderedList', icon: ListOrdered, title: 'Numbered List' }
  ],
  alignment: [
    { command: 'justifyLeft', icon: AlignLeft, title: 'Align Left' },
    { command: 'justifyCenter', icon: AlignCenter, title: 'Align Center' },
    { command: 'justifyRight', icon: AlignRight, title: 'Align Right' }
  ],
  insert: [
    { command: 'createLink', icon: Link2, title: 'Insert Link' },
    { command: 'insertImage', icon: Image, title: 'Insert Image' },
    { command: 'insertHorizontalRule', icon: Minus, title: 'Horizontal Line' },
    { command: 'formatBlock', icon: Quote, title: 'Quote', argument: 'blockquote' },
    { command: 'formatBlock', icon: Code, title: 'Code Block', argument: 'pre' }
  ],
  history: [
    { command: 'undo', icon: Undo, title: 'Undo (Ctrl+Z)' },
    { command: 'redo', icon: Redo, title: 'Redo (Ctrl+Y)' }
  ]
};

export const RichTextEditor: React.FC<RichTextEditorProps> = ({
  value,
  onChange,
  placeholder = 'Start typing...',
  minHeight = 200,
  maxHeight = 500,
  disabled = false,
  toolbarOptions = ['basic', 'formatting', 'lists', 'alignment', 'insert', 'history'],
  className = ''
}) => {
  const editorRef = useRef<HTMLDivElement>(null);
  const [showLinkModal, setShowLinkModal] = useState(false);
  const [showImageModal, setShowImageModal] = useState(false);
  const [linkUrl, setLinkUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');

  // Execute command
  const execCommand = useCallback((command: string, argument?: string) => {
    if (command === 'createLink') {
      setShowLinkModal(true);
      return;
    }
    if (command === 'insertImage') {
      setShowImageModal(true);
      return;
    }

    document.execCommand(command, false, argument);
    editorRef.current?.focus();
  }, []);

  // Handle content change
  const handleInput = useCallback(() => {
    if (editorRef.current) {
      onChange(editorRef.current.innerHTML);
    }
  }, [onChange]);

  // Handle keyboard shortcuts
  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey) {
      switch (e.key.toLowerCase()) {
        case 'b':
          e.preventDefault();
          execCommand('bold');
          break;
        case 'i':
          e.preventDefault();
          execCommand('italic');
          break;
        case 'u':
          e.preventDefault();
          execCommand('underline');
          break;
      }
    }
  }, [execCommand]);

  // Insert link
  const insertLink = () => {
    if (linkUrl) {
      document.execCommand('createLink', false, linkUrl);
      setLinkUrl('');
    }
    setShowLinkModal(false);
    editorRef.current?.focus();
  };

  // Insert image
  const insertImage = () => {
    if (imageUrl) {
      document.execCommand('insertImage', false, imageUrl);
      setImageUrl('');
    }
    setShowImageModal(false);
    editorRef.current?.focus();
  };

  // Render toolbar buttons
  const renderToolbar = () => {
    return toolbarOptions.map((group, groupIdx) => {
      const buttons = toolbarGroups[group];
      if (!buttons) return null;

      return (
        <React.Fragment key={group}>
          {groupIdx > 0 && <div className="w-px h-6 bg-gray-200 mx-1" />}
          <div className="flex items-center gap-0.5">
            {buttons.map((button, idx) => {
              const Icon = button.icon;
              return (
                <button
                  key={`${button.command}-${idx}`}
                  type="button"
                  onClick={() => execCommand(button.command, button.argument)}
                  title={button.title}
                  disabled={disabled}
                  className={`
                    p-1.5 rounded hover:bg-gray-100 transition
                    disabled:opacity-50 disabled:cursor-not-allowed
                  `}
                >
                  <Icon size={18} className="text-gray-600" />
                </button>
              );
            })}
          </div>
        </React.Fragment>
      );
    });
  };

  return (
    <div className={`border border-gray-300 rounded-lg overflow-hidden ${disabled ? 'opacity-50' : ''} ${className}`}>
      {/* Toolbar */}
      <div className="flex items-center gap-1 p-2 bg-gray-50 border-b border-gray-200 flex-wrap">
        {renderToolbar()}
      </div>

      {/* Editor */}
      <div
        ref={editorRef}
        contentEditable={!disabled}
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        dangerouslySetInnerHTML={{ __html: value }}
        className="p-4 outline-none overflow-y-auto prose prose-sm max-w-none"
        style={{ minHeight, maxHeight }}
        data-placeholder={placeholder}
      />

      {/* Link Modal */}
      {showLinkModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowLinkModal(false)} />
          <div className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Insert Link</h3>
            <input
              type="url"
              value={linkUrl}
              onChange={(e) => setLinkUrl(e.target.value)}
              placeholder="https://example.com"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 mb-4"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowLinkModal(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={insertLink}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
              >
                Insert
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {showImageModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowImageModal(false)} />
          <div className="relative bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Insert Image</h3>
            <input
              type="url"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
              placeholder="https://example.com/image.jpg"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-violet-500 focus:border-violet-500 mb-4"
              autoFocus
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowImageModal(false)}
                className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={insertImage}
                className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-700"
              >
                Insert
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Placeholder Style */}
      <style>{`
        [contenteditable=true]:empty:before {
          content: attr(data-placeholder);
          color: #9ca3af;
          pointer-events: none;
        }
      `}</style>
    </div>
  );
};

// Simple Markdown Editor Alternative
export const MarkdownEditor: React.FC<{
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  rows?: number;
  disabled?: boolean;
}> = ({ value, onChange, placeholder, rows = 10, disabled }) => {
  const [preview, setPreview] = useState(false);

  // Basic markdown to HTML conversion
  const markdownToHtml = (md: string): string => {
    return md
      .replace(/^### (.*$)/gim, '<h3>$1</h3>')
      .replace(/^## (.*$)/gim, '<h2>$1</h2>')
      .replace(/^# (.*$)/gim, '<h1>$1</h1>')
      .replace(/\*\*(.*)\*\*/gim, '<strong>$1</strong>')
      .replace(/\*(.*)\*/gim, '<em>$1</em>')
      .replace(/!\[(.*?)\]\((.*?)\)/gim, '<img alt="$1" src="$2" />')
      .replace(/\[(.*?)\]\((.*?)\)/gim, '<a href="$2">$1</a>')
      .replace(/`(.*?)`/gim, '<code>$1</code>')
      .replace(/\n/gim, '<br />');
  };

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      {/* Toolbar */}
      <div className="flex items-center justify-between p-2 bg-gray-50 border-b border-gray-200">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setPreview(false)}
            className={`px-3 py-1 text-sm rounded ${!preview ? 'bg-white shadow' : 'hover:bg-gray-100'}`}
          >
            Write
          </button>
          <button
            type="button"
            onClick={() => setPreview(true)}
            className={`px-3 py-1 text-sm rounded ${preview ? 'bg-white shadow' : 'hover:bg-gray-100'}`}
          >
            Preview
          </button>
        </div>
        <span className="text-xs text-gray-500">Markdown supported</span>
      </div>

      {/* Editor / Preview */}
      {preview ? (
        <div 
          className="p-4 prose prose-sm max-w-none min-h-[200px]"
          dangerouslySetInnerHTML={{ __html: markdownToHtml(value) }}
        />
      ) : (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          disabled={disabled}
          className="w-full p-4 outline-none resize-none font-mono text-sm"
        />
      )}
    </div>
  );
};

export default RichTextEditor;
