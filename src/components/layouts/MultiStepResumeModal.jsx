// components/layouts/MultiStepResumeModal.jsx
import React, { useState } from 'react';

const MultiStepResumeModal = ({ open, onClose, onCreate }) => {
  const [title, setTitle] = useState('');

  const handleSubmit = () => {
    if (!title.trim()) return;
    onCreate(title);
    setTitle('');
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white p-6 rounded-lg shadow-xl w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Create New Resume</h2>
        <input
          type="text"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg mb-4"
          placeholder="Enter resume title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm rounded-lg border border-gray-300 hover:bg-gray-100"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            className="px-4 py-2 text-sm rounded-lg bg-purple-600 text-white hover:bg-purple-700"
          >
            Create
          </button>
        </div>
      </div>
    </div>
  );
};

export default MultiStepResumeModal;
