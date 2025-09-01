import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { createResume } from '../../redux/slices/resumeSlice';
import { toast } from 'react-toastify';
import { useNavigate } from 'react-router-dom';
import Modal from '../../components/Modal.jsx'; 

const CreateResumeModal = ({ isOpen, onClose }) => {
  const [title, setTitle] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleCreate = async () => {
    if (!title.trim()) {
      toast.error('Please enter a title');
      return;
    }

    try {
      const result = await dispatch(createResume({ title })).unwrap();
      toast.success('Resume created!');
      setTitle('');
      onClose();
navigate('/dashboard');

    } catch (err) {
      toast.error(err || 'Failed to create resume');
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Resume">
      <div className="space-y-4">
        <label htmlFor="title" className="block text-sm font-medium text-gray-700">
          Resume Title
        </label>
        <input
          id="title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Full Stack Developer"
          className="w-full border border-gray-300 px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
        />

        <div className="flex justify-end gap-3 mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
          >
            Cancel
          </button>
          <button
            onClick={handleCreate}
            className="px-4 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Create Resume
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default CreateResumeModal;
