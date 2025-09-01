import React from 'react';

const CreateResumeCard = ({ onClick }) => {
  return (
    <div
      onClick={onClick}
      className="cursor-pointer bg-purple-300 flex items-center justify-center border-2 border-dashed border-gray-400 p-6 rounded-lg text-gray-600 hover:bg-gray-50 hover:border-gray-600 transition"
    >
      <span className="text-lg font-medium">+ Add New Resume</span>
    </div>
  );
};

export default CreateResumeCard;
