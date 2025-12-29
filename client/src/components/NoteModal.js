import React, { useState, useEffect } from 'react';

const NoteModal = ({ isOpen, onClose, onSave, onDelete, initialText = '', inline = false }) => {
  const [text, setText] = useState(initialText);

  // keep internal text in sync when modal opens or initialText changes
  useEffect(() => {
    if (isOpen) setText(initialText || '');
  }, [isOpen, initialText]);

  if (!isOpen) return null;

  const handleSave = () => {
    onSave(text.trim());
  };

  if (inline) {
    return (
      <div className="note-editor-inline">
        <div className="note-editor-card">
          <textarea
            maxLength={60}
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="note-editor-textarea"
            placeholder="Write a short note (60 chars)"
          />
          <div className="note-editor-actions">
            <span className="note-counter">{text.length}/60</span>
            <div>
              {initialText && onDelete && (
                <button
                  onClick={() => { const confirmed = typeof window !== 'undefined' && window.confirm('Delete this note?'); if (confirmed) onDelete(); }}
                  className="note-delete-btn"
                >Delete</button>
              )}
              <button onClick={onClose} className="note-cancel-btn">Cancel</button>
              <button onClick={handleSave} className="note-save-btn">Save</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md shadow-lg">
        <h3 className="text-lg font-semibold mb-3">Post a Note</h3>
        <textarea
          maxLength={60}
          value={text}
          onChange={(e) => setText(e.target.value)}
          className="w-full border rounded p-2 h-24 resize-none"
          placeholder="Share a quick thought (60 chars)"
        />
        <div className="flex items-center justify-between mt-3">
          <span className="text-sm text-gray-500">{text.length}/60</span>
          <div className="space-x-2">
            {initialText && onDelete && (
              <button
                onClick={() => {
                  const confirmed = typeof window !== 'undefined' && window.confirm('Delete this note?');
                  if (confirmed) onDelete();
                }}
                className="px-3 py-1 rounded border text-red-600"
              >
                Delete
              </button>
            )}
            <button onClick={onClose} className="px-3 py-1 rounded border">Cancel</button>
            <button onClick={handleSave} className="px-3 py-1 rounded bg-indigo-600 text-white">Save</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NoteModal;
