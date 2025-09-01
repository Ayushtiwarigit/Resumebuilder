import React from 'react';

const Input = ({ value, onChange, placeholder, type = "text", label }) => {
  return (
    <div className="mb-4">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        type={type}
        className="form-input w-full bg-white border border-slate-100 px-3 py-2 rounded-md outline-none text-sm text-black"
      />
    </div>
  );
};

export default Input;
