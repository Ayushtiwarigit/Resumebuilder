import React from 'react';

const CreateResumeCard = ({ onClick }) => {
  return (
    <div
      onClick={onClick}
      className="flex flex-col items-center justify-center bg-white border-2 border-dashed border-purple-400 rounded-lg shadow hover:shadow-md cursor-pointer p-6 text-center"
    >
      <span className="text-4xl text-purple-500 mb-2">+</span>
      <span className="text-sm font-medium text-purple-700">Create Your Resume</span>
    </div>
  );
};

export default CreateResumeCard;
