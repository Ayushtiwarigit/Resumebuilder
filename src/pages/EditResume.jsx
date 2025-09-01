import React, { useState, useRef, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { Document, Page, pdfjs } from "react-pdf";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Linkedin,
  Github,
  Globe,
  Briefcase,
  Book,
  Code,
  Award,
  Languages,
  Heart,
  Plus,
  Trash2,
  ArrowLeft,
  ArrowRight,
  Save,
  Download,
  Palette,
  Eye,
  EyeOff,
  AlertCircle,
  Layout,
  GraduationCap,
  ExternalLink,
} from "lucide-react";
import { fetchUserFromToken, logout } from "../redux/slices/authSlice.js";

pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

// Color Palettes
const colorPalettes = [
  {
    name: "Professional Blue",
    primary: "#2563eb",
    secondary: "#1e40af",
    accent: "#3b82f6",
  },
  {
    name: "Modern Green",
    primary: "#059669",
    secondary: "#047857",
    accent: "#10b981",
  },
  {
    name: "Corporate Purple",
    primary: "#7c3aed",
    secondary: "#6d28d9",
    accent: "#8b5cf6",
  },
  {
    name: "Elegant Red",
    primary: "#dc2626",
    secondary: "#b91c1c",
    accent: "#ef4444",
  },
  {
    name: "Creative Orange",
    primary: "#ea580c",
    secondary: "#c2410c",
    accent: "#f97316",
  },
];

// Resume Templates
const resumeTemplates = [
  {
    id: 1,
    name: "Professional Classic",
    preview: "/api/placeholder/200/250",
    description: "Clean and professional design with header section",
  },
  {
    id: 2,
    name: "Modern Sidebar",
    preview: "/api/placeholder/200/250",
    description: "Two-column layout with sidebar for contact info",
  },
  {
    id: 3,
    name: "Minimalist Clean",
    preview: "/api/placeholder/200/250",
    description: "Simple and clean design with minimal styling",
  },
  {
    id: 4,
    name: "Creative Timeline",
    preview: "/api/placeholder/200/250",
    description: "Timeline-based layout highlighting career progression",
  },
  {
    id: 5,
    name: "Executive Modern",
    preview: "/api/placeholder/200/250",
    description: "Modern design with a focus on executive experience",
  },
  {
    id: 6,
    name: "Creative Portfolio",
    preview: "/api/placeholder/200/250",
    description: "Portfolio-style layout showcasing creative work",
  },
];

// Validation functions
const validateName = (value) => {
  if (!value.trim()) return "Name is required";
  if (!/^[a-zA-Z\s]+$/.test(value))
    return "Name should not contain numbers or special characters";
  return "";
};

const validateEmail = (value) => {
  if (!value.trim()) return "Email is required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
    return "Please enter a valid email address";
  return "";
};

const validatePhone = (value) => {
  if (!value.trim()) return "Phone is required";
  if (!/^\d+$/.test(value)) return "Phone number should contain only numbers";
  if (value.length < 10) return "Phone number should be at least 10 digits";
  return "";
};

const validateDate = (value) => {
  if (!value.trim()) return "Date is required";
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value))
    return "Please enter a valid date (YYYY-MM-DD)";
  return "";
};

const validateUrl = (value) => {
  if (
    value.trim() &&
    !/^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/.test(
      value
    )
  ) {
    return "Please enter a valid URL";
  }
  return "";
};

// FormField Component
const FormField = ({
  label,
  value,
  onChange,
  type = "text",
  icon,
  placeholder = "",
  required = false,
  error,
  validation,
}) => {
  const [localError, setLocalError] = useState("");

  const handleChange = (e) => {
    const newValue = e.target.value;
    onChange(e);
    if (validation) {
      const validationError = validation(newValue);
      setLocalError(validationError || "");
    }
  };

  return (
    <div className="mb-4">
      <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
        {icon && <span className="mr-2 text-gray-500">{icon}</span>}
        {label} {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {type === "textarea" ? (
        <textarea
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            error || localError
              ? "border-red-500"
              : "border-gray-300 focus:border-blue-500"
          }`}
          rows="4"
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
        />
      ) : type === "date" ? (
        <DatePicker
          selected={value ? new Date(value) : null}
          onChange={(date) =>
            onChange({ target: { value: date.toISOString().split("T")[0] } })
          }
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            error || localError
              ? "border-red-500"
              : "border-gray-300 focus:border-blue-500"
          }`}
          placeholderText={placeholder}
        />
      ) : type === "number" ? (
        <input
          type="number"
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            error || localError
              ? "border-red-500"
              : "border-gray-300 focus:border-blue-500"
          }`}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
        />
      ) : (
        <input
          type={type}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            error || localError
              ? "border-red-500"
              : "border-gray-300 focus:border-blue-500"
          }`}
          value={value}
          onChange={handleChange}
          placeholder={placeholder}
          required={required}
        />
      )}
      {(error || localError) && (
        <p className="text-red-500 text-xs mt-1 flex items-center">
          <AlertCircle size={12} className="mr-1" />
          {error || localError}
        </p>
      )}
    </div>
  );
};

// Template Selector Component
const TemplateSelector = ({ selectedTemplate, onTemplateChange }) => (
  <div className="mb-6">
    <h3 className="text-lg font-semibold mb-4 flex items-center">
      <Layout className="mr-2" /> Choose Resume Template
    </h3>
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      {resumeTemplates.map((template) => (
        <div
          key={template.id}
          className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${
            selectedTemplate === template.id
              ? "border-blue-500 bg-blue-50"
              : "border-gray-200 hover:border-gray-300"
          }`}
          onClick={() => onTemplateChange(template.id)}
        >
          <div className="w-full h-32 bg-gray-100 rounded-md mb-3 flex items-center justify-center">
            <Layout size={32} className="text-gray-400" />
          </div>
          <h4 className="font-semibold text-sm mb-1">{template.name}</h4>
          <p className="text-xs text-gray-600">{template.description}</p>
        </div>
      ))}
    </div>
  </div>
);

// Color Palette Selector Component
const ColorPaletteSelector = ({ selectedPalette, onPaletteChange }) => {
  const [customPalette, setCustomPalette] = useState(null);
  const [showColorPicker, setShowColorPicker] = useState(false);

  const handleColorChange = (colorType, colorValue) => {
    setCustomPalette({
      ...customPalette,
      [colorType]: colorValue,
    });
  };

  const handleApplyCustomPalette = () => {
    if (customPalette) {
      // Add custom palette to the list or apply it directly
      onPaletteChange(customPalette);
    }
  };

  return (
    <div className="mb-6">
      <h3 className="text-lg font-semibold mb-4 flex items-center">
        <Palette className="mr-2" /> Choose Color Palette
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {colorPalettes.map((palette, index) => (
          <div
            key={index}
            className={`p-3 border-2 rounded-lg cursor-pointer transition-all ${
              selectedPalette === index
                ? "border-blue-500 bg-blue-50"
                : "border-gray-200 hover:border-gray-300"
            }`}
            onClick={() => onPaletteChange(index)}
          >
            <div className="flex items-center space-x-2 mb-2">
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: palette.primary }}
              ></div>
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: palette.secondary }}
              ></div>
              <div
                className="w-4 h-4 rounded-full"
                style={{ backgroundColor: palette.accent }}
              ></div>
            </div>
            <p className="text-sm font-medium">{palette.name}</p>
          </div>
        ))}
      </div>
      <div className="mt-6">
        <button
          onClick={() => setShowColorPicker(!showColorPicker)}
          className="flex items-center px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
        >
          {showColorPicker ? <EyeOff size={16} /> : <Eye size={16} />}
          <span className="ml-2">
            {showColorPicker ? "Hide" : "Show"} Color Picker
          </span>
        </button>
      </div>
      {showColorPicker && (
        <div className="mt-4 p-4 bg-gray-50 rounded-lg">
          <h4 className="text-md font-semibold mb-4">Customize Colors</h4>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Primary Color
              </label>
              <input
                type="color"
                value={customPalette?.primary || "#2563eb"}
                onChange={(e) => handleColorChange("primary", e.target.value)}
                className="w-full h-10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Secondary Color
              </label>
              <input
                type="color"
                value={customPalette?.secondary || "#1e40af"}
                onChange={(e) => handleColorChange("secondary", e.target.value)}
                className="w-full h-10"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Accent Color
              </label>
              <input
                type="color"
                value={customPalette?.accent || "#3b82f6"}
                onChange={(e) => handleColorChange("accent", e.target.value)}
                className="w-full h-10"
              />
            </div>
            <button
              onClick={handleApplyCustomPalette}
              className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Apply Custom Palette
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

// Personal Information Step
const PersonalInfoStep = ({ form, handleInputChange, errors, setErrors }) => {
  const validate = () => {
    const newErrors = {
      fullname: validateName(form.profileInfo.fullname),
      designation: validateName(form.profileInfo.designation),
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some((error) => error !== "");
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h3 className="text-xl font-bold mb-6 flex items-center text-gray-800">
        <User className="mr-2" /> Personal Information
      </h3>
      <div className="grid md:grid-cols-2 gap-4">
        <FormField
          label="Full Name"
          value={form.profileInfo.fullname}
          onChange={(e) => {
            handleInputChange("profileInfo", "fullname", e.target.value);
            setErrors({ ...errors, fullname: validateName(e.target.value) });
          }}
          icon={<User size={16} />}
          required
          error={errors.fullname}
          validation={validateName}
        />
        <FormField
          label="Job Title"
          value={form.profileInfo.designation}
          onChange={(e) => {
            handleInputChange("profileInfo", "designation", e.target.value);
            setErrors({ ...errors, designation: validateName(e.target.value) });
          }}
          icon={<Briefcase size={16} />}
          required
          error={errors.designation}
          validation={validateName}
        />
      </div>
      <FormField
        label="Professional Summary"
        value={form.profileInfo.summary}
        onChange={(e) =>
          handleInputChange("profileInfo", "summary", e.target.value)
        }
        type="textarea"
        placeholder="Write a brief summary about your professional experience and career goals..."
      />
    </div>
  );
};

// Contact Information Step
const ContactInfoStep = ({ form, handleInputChange, errors, setErrors }) => {
  const validate = () => {
    const newErrors = {
      email: validateEmail(form.contactInfo.email),
      phone: validatePhone(form.contactInfo.phone),
      location: "",
      linkedin: validateUrl(form.contactInfo.linkedin),
      github: validateUrl(form.contactInfo.github),
      website: validateUrl(form.contactInfo.website),
    };
    setErrors(newErrors);
    return !Object.values(newErrors).some((error) => error !== "");
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h3 className="text-xl font-bold mb-6 flex items-center text-gray-800">
        <Mail className="mr-2" /> Contact Information
      </h3>
      <div className="grid md:grid-cols-2 gap-4">
        <FormField
          label="Email"
          value={form.contactInfo.email}
          onChange={(e) => {
            handleInputChange("contactInfo", "email", e.target.value);
            setErrors({ ...errors, email: validateEmail(e.target.value) });
          }}
          type="email"
          icon={<Mail size={16} />}
          required
          error={errors.email}
          validation={validateEmail}
        />
        <FormField
          label="Phone"
          value={form.contactInfo.phone}
          onChange={(e) => {
            handleInputChange("contactInfo", "phone", e.target.value);
            setErrors({ ...errors, phone: validatePhone(e.target.value) });
          }}
          type="number"
          icon={<Phone size={16} />}
          required
          error={errors.phone}
          validation={validatePhone}
        />
        <FormField
          label="Location"
          value={form.contactInfo.location}
          onChange={(e) =>
            handleInputChange("contactInfo", "location", e.target.value)
          }
          icon={<MapPin size={16} />}
          error={errors.location}
        />
        <FormField
          label="LinkedIn"
          value={form.contactInfo.linkedin}
          onChange={(e) => {
            handleInputChange("contactInfo", "linkedin", e.target.value);
            setErrors({ ...errors, linkedin: validateUrl(e.target.value) });
          }}
          icon={<Linkedin size={16} />}
          error={errors.linkedin}
          validation={validateUrl}
        />
        <FormField
          label="GitHub"
          value={form.contactInfo.github}
          onChange={(e) => {
            handleInputChange("contactInfo", "github", e.target.value);
            setErrors({ ...errors, github: validateUrl(e.target.value) });
          }}
          icon={<Github size={16} />}
          error={errors.github}
          validation={validateUrl}
        />
        <FormField
          label="Website"
          value={form.contactInfo.website}
          onChange={(e) => {
            handleInputChange("contactInfo", "website", e.target.value);
            setErrors({ ...errors, website: validateUrl(e.target.value) });
          }}
          icon={<Globe size={16} />}
          error={errors.website}
          validation={validateUrl}
        />
      </div>
    </div>
  );
};


const ArrayItemForm = ({
  title,
  icon,
  items,
  onAdd,
  onRemove,
  onUpdate,
  fields,
  emptyItem,
}) => {
  const [errors, setErrors] = useState({});

  const validateItem = (item, index) => {
    const newErrors = {};
    fields.forEach((field) => {
      if (field.required) {
        if (!item[field.key]?.trim()) {
          newErrors[`${index}-${field.key}`] = `${field.label} is required`;
        } else if (field.key === "email") {
          const emailError = validateEmail(item[field.key]);
          if (emailError) newErrors[`${index}-${field.key}`] = emailError;
        } else if (field.key === "phone") {
          const phoneError = validatePhone(item[field.key]);
          if (phoneError) newErrors[`${index}-${field.key}`] = phoneError;
        } else if (
          field.key === "name" &&
          !/^[a-zA-Z\s]+$/.test(item[field.key])
        ) {
          newErrors[
            `${index}-${field.key}`
          ] = `${field.label} should not contain numbers or special characters`;
        }
      }
    });
    setErrors((prev) => ({ ...prev, ...newErrors }));
    return Object.keys(newErrors).length === 0;
  };

  const handleUpdate = (index, key, value) => {
    onUpdate(index, key, value);
    validateItem({ ...items[index], [key]: value }, index);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h3 className="text-xl font-bold mb-6 flex items-center text-gray-800">
        {icon} {title}
      </h3>
      {items.map((item, index) => (
        <div
          key={index}
          className="mb-6 p-4 border border-gray-200 rounded-lg bg-gray-50"
        >
          <div className="grid md:grid-cols-2 gap-4">
            {fields.map((field) => (
              <FormField
                key={field.key}
                label={field.label}
                value={item[field.key] || ""}
                onChange={(e) => handleUpdate(index, field.key, e.target.value)}
                type={field.type || "text"}
                required={field.required}
                error={errors[`${index}-${field.key}`]}
                validation={
                  field.key === "email"
                    ? validateEmail
                    : field.key === "phone"
                    ? validatePhone
                    : field.key === "name"
                    ? validateName
                    : null
                }
              />
            ))}
          </div>
          <button
            onClick={() => onRemove(index)}
            className="flex items-center px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
          >
            <Trash2 className="mr-2" size={16} /> Remove
          </button>
        </div>
      ))}
      <button
        onClick={() => onAdd(emptyItem)}
        className="flex items-center px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
      >
        <Plus className="mr-2" size={16} /> Add {title.split(" ")[0]}
      </button>
    </div>
  );
};

// Skills Step Component
const SkillsStep = ({ form, setForm, handleSkillAdd, handleSkillRemove }) => {
  const [error, setError] = useState("");

  const validateSkill = (value) => {
    if (!value.trim()) return "Skill name is required";
    if (!/^[a-zA-Z\s]+$/.test(value))
      return "Skill name should not contain numbers or special characters";
    return "";
  };

  const handleAdd = () => {
    const trimmed = form.newSkill.trim();
    const validationError = validateSkill(trimmed);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (form.skills.some((skill) => skill.name === trimmed)) {
      setError("Skill already exists");
      return;
    }
    setError("");
    handleSkillAdd();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm border">
      <h3 className="text-xl font-bold mb-6 flex items-center text-gray-800">
        <Code className="mr-2" /> Skills
      </h3>
      <div className="mb-6">
        <div className="flex gap-2">
          <input
            type="text"
            className={`flex-1 px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              error ? "border-red-500" : "border-gray-300 focus:border-blue-500"
            }`}
            value={form.newSkill}
            onChange={(e) => {
              setForm({ ...form, newSkill: e.target.value });
              setError(validateSkill(e.target.value));
            }}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
            placeholder="Type skill and press Enter"
          />
          <button
            onClick={handleAdd}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            Add
          </button>
        </div>
        {error && (
          <p className="text-red-500 text-xs mt-1 flex items-center">
            <AlertCircle size={12} className="mr-1" />
            {error}
          </p>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {form.skills.map((skill, index) => (
          <div
            key={index}
            className="bg-gray-100 px-3 py-2 rounded-full flex items-center border"
          >
            <span className="text-sm">{skill.name}</span>
            <input
              type="number"
              min="0"
              max="100"
              value={skill.progress}
              onChange={(e) => {
                const value = Math.min(
                  100,
                  Math.max(0, Number(e.target.value))
                );
                const updatedSkills = [...form.skills];
                updatedSkills[index].progress = value;
                setForm({ ...form, skills: updatedSkills });
              }}
              className="ml-2 w-16 px-2 py-1 border rounded"
            />
            <div className="w-20 h-4 bg-gray-200 rounded-full ml-2">
              <div
                className="h-full bg-green-500 rounded-full"
                style={{ width: `${skill.progress}%` }}
              ></div>
            </div>
            <button
              onClick={() => handleSkillRemove(index)}
              className="ml-2 text-red-500 hover:text-red-700"
            >
              <Trash2 size={14} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

// Template Components
const Template1 = ({ form, palette }) => (
  <div
    className="bg-white shadow-lg"
    style={{
      width: "210mm",
      height: "297mm",
      margin: "0 auto",
      padding: "20mm",
    }}
  >
    <div
      className="p-4 text-white"
      style={{ backgroundColor: palette.primary }}
    >
      <h1 className="text-2xl font-bold mb-1">
        {form.profileInfo.fullname || "Your Name"}
      </h1>
      <p className="text-lg opacity-90">
        {form.profileInfo.designation || "Your Job Title"}
      </p>
    </div>
    <div className="px-4 py-2 bg-gray-50 border-b">
      <div className="flex flex-wrap gap-2 text-xs text-gray-600">
        {form.contactInfo.email && (
          <div className="flex items-center">
            <Mail size={12} className="mr-1" />
            <span>{form.contactInfo.email}</span>
          </div>
        )}
        {form.contactInfo.phone && (
          <div className="flex items-center">
            <Phone size={12} className="mr-1" />
            <span>{form.contactInfo.phone}</span>
          </div>
        )}
        {form.contactInfo.location && (
          <div className="flex items-center">
            <MapPin size={12} className="mr-1" />
            <span>{form.contactInfo.location}</span>
          </div>
        )}
        {form.contactInfo.linkedin && (
          <div className="flex items-center">
            <Linkedin size={12} className="mr-1" />
            <a
              href={form.contactInfo.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500"
            >
              LinkedIn
            </a>
          </div>
        )}
        {form.contactInfo.website && (
          <div className="flex items-center">
            <Globe size={12} className="mr-1" />
            <a
              href={form.contactInfo.website}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500"
            >
              Website
            </a>
          </div>
        )}
      </div>
    </div>
    <div className="p-4">
      {form.profileInfo.summary && (
        <div className="mb-3">
          <h2
            className="text-base font-bold mb-1 border-b-2 pb-1"
            style={{ borderColor: palette.accent }}
          >
            Professional Summary
          </h2>
          <p className="text-gray-700 text-xs leading-relaxed">
            {form.profileInfo.summary}
          </p>
        </div>
      )}
      {form.workExperience.length > 0 && (
        <div className="mb-3">
          <h2
            className="text-base font-bold mb-1 border-b-2 pb-1"
            style={{ borderColor: palette.accent }}
          >
            Work Experience
          </h2>
          {form.workExperience.map((exp, index) => (
            <div key={index} className="mb-2">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-semibold text-gray-800 text-sm">
                  {exp.role}
                </h3>
                <span className="text-xs text-gray-500">
                  {exp.startDate} - {exp.endDate}
                </span>
              </div>
              <p
                className="font-medium text-gray-600 text-xs mb-1"
                style={{ color: palette.primary }}
              >
                {exp.company}
              </p>
              <p className="text-xs text-gray-700 leading-relaxed">
                {exp.description}
              </p>
            </div>
          ))}
        </div>
      )}
      {form.education.length > 0 && (
        <div className="mb-3">
          <h2
            className="text-base font-bold mb-1 border-b-2 pb-1"
            style={{ borderColor: palette.accent }}
          >
            Education
          </h2>
          {form.education.map((edu, index) => (
            <div key={index} className="mb-2">
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-semibold text-gray-800 text-sm">
                  {edu.degree}
                </h3>
                <span className="text-xs text-gray-500">
                  {edu.startDate} - {edu.endDate}
                </span>
              </div>
              <p
                className="font-medium text-xs"
                style={{ color: palette.primary }}
              >
                {edu.institution}
              </p>
            </div>
          ))}
        </div>
      )}
      {form.skills.length > 0 && (
        <div className="mb-3">
          <h2
            className="text-base font-bold mb-1 border-b-2 pb-1"
            style={{ borderColor: palette.accent }}
          >
            Skills
          </h2>
          <div className="flex flex-wrap gap-1">
            {form.skills.map((skill, index) => (
              <span
                key={index}
                className="px-2 py-1 text-xs font-medium text-white rounded-full"
                style={{ backgroundColor: palette.primary }}
              >
                {skill.name}
              </span>
            ))}
          </div>
        </div>
      )}
      {form.projects.length > 0 && (
        <div className="mb-3">
          <h2
            className="text-base font-bold mb-1 border-b-2 pb-1"
            style={{ borderColor: palette.accent }}
          >
            Projects
          </h2>
          {form.projects.map((project, index) => (
            <div key={index} className="mb-2">
              <h3 className="font-semibold text-gray-800 text-sm">
                {project.title}
              </h3>
              <p className="text-xs text-gray-700 mb-1">
                {project.description}
              </p>
              <div className="flex gap-2 text-xs text-gray-500">
                {project.github && (
                  <span>
                    GitHub:{" "}
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500"
                    >
                      {project.github}
                    </a>
                  </span>
                )}
                {project.liveDemo && (
                  <span>
                    Live Demo:{" "}
                    <a
                      href={project.liveDemo}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500"
                    >
                      {project.liveDemo}
                    </a>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {form.certifications.length > 0 && (
        <div className="mb-3">
          <h2
            className="text-base font-bold mb-1 border-b-2 pb-1"
            style={{ borderColor: palette.accent }}
          >
            Certifications
          </h2>
          {form.certifications.map((cert, index) => (
            <div key={index} className="mb-2">
              <h3 className="font-semibold text-gray-800 text-sm">
                {cert.title}
              </h3>
              <p className="text-xs text-gray-700 mb-1">{cert.issuer}</p>
              <p className="text-xs text-gray-500">{cert.year}</p>
            </div>
          ))}
        </div>
      )}
      {form.languages.length > 0 && (
        <div className="mb-3">
          <h2
            className="text-base font-bold mb-1 border-b-2 pb-1"
            style={{ borderColor: palette.accent }}
          >
            Languages
          </h2>
          <div className="flex flex-wrap gap-1">
            {form.languages.map((lang, index) => (
              <span
                key={index}
                className="px-2 py-1 text-xs font-medium text-white rounded-full"
                style={{ backgroundColor: palette.primary }}
              >
                {lang.name}
              </span>
            ))}
          </div>
        </div>
      )}
      {form.interests.length > 0 && (
        <div className="mb-3">
          <h2
            className="text-base font-bold mb-1 border-b-2 pb-1"
            style={{ borderColor: palette.accent }}
          >
            Interests
          </h2>
          <div className="flex flex-wrap gap-1">
            {form.interests.map((interest, index) => (
              <span
                key={index}
                className="px-2 py-1 text-xs font-medium text-white rounded-full"
                style={{ backgroundColor: palette.primary }}
              >
                {interest.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  </div>
);

// Main Resume Builder Component
const ResumeBuilder = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const token = useSelector((state) => state.auth.token);
  const [step, setStep] = useState(1);
  const [selectedPalette, setSelectedPalette] = useState(0);
  const [selectedTemplate, setSelectedTemplate] = useState(1);
  const [showPreview, setShowPreview] = useState(true);
  const [errors, setErrors] = useState({});
  const previewRef = useRef();
  const [form, setForm] = useState({
    profileInfo: { fullname: "", designation: "", summary: "" },
    contactInfo: {
      email: "",
      phone: "",
      location: "",
      linkedin: "",
      github: "",
      website: "",
    },
    workExperience: [],
    education: [],
    skills: [],
    projects: [],
    certifications: [],
    languages: [],
    interests: [],
    newSkill: "",
  });

  useEffect(() => {
    dispatch(fetchUserFromToken());
    const savedForm = localStorage.getItem("resumeForm");
    if (savedForm) {
      setForm(JSON.parse(savedForm));
    }
  }, [dispatch]);

  useEffect(() => {
    localStorage.setItem("resumeForm", JSON.stringify(form));
  }, [form]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const handleHeaderClick = () => {
    if (token) {
      navigate("/dashboard");
    } else {
      navigate("/");
    }
  };

  const handleInputChange = (section, key, value) => {
    setForm((prev) => ({
      ...prev,
      [section]: { ...prev[section], [key]: value },
    }));
  };

  const handleArrayInputChange = (section, index, key, value) => {
    const updatedSection = [...form[section]];
    updatedSection[index][key] = value;
    setForm((prev) => ({ ...prev, [section]: updatedSection }));
  };

  const handleAddItem = (section, item) => {
    setForm((prev) => ({ ...prev, [section]: [...prev[section], item] }));
  };

  const handleRemoveItem = (section, index) => {
    const updatedSection = [...form[section]];
    updatedSection.splice(index, 1);
    setForm((prev) => ({ ...prev, [section]: updatedSection }));
  };

  const handleSkillAdd = () => {
    const trimmed = form.newSkill.trim();
    if (trimmed && !form.skills.some((skill) => skill.name === trimmed)) {
      setForm((prev) => ({
        ...prev,
        skills: [...prev.skills, { name: trimmed, progress: 0 }],
        newSkill: "",
      }));
    }
  };

  const handleSkillRemove = (index) => {
    const updatedSkills = [...form.skills];
    updatedSkills.splice(index, 1);
    setForm((prev) => ({ ...prev, skills: updatedSkills }));
  };

  const handleDownload = () => {
    const printWindow = window.open("", "_blank");
    const previewContent = previewRef.current.innerHTML;
    printWindow.document.write(`
      <html>
        <head>
          <title>Resume</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 0; padding: 0; }
            .bg-gray-50 { background-color: #f9fafb; }
            .text-white { color: white; }
            .text-gray-600 { color: #6b7280; }
            .text-gray-700 { color: #374151; }
            .text-gray-800 { color: #1f2937; }
            .border-b { border-bottom: 1px solid #e5e7eb; }
            .border-b-2 { border-bottom: 2px solid; }
            .font-bold { font-weight: bold; }
            .font-semibold { font-weight: 600; }
            .font-medium { font-weight: 500; }
            .text-xs { font-size: 0.75rem; }
            .text-sm { font-size: 0.875rem; }
            .text-base { font-size: 1rem; }
            .text-lg { font-size: 1.125rem; }
            .mb-1 { margin-bottom: 0.25rem; }
            .mb-2 { margin-bottom: 0.5rem; }
            .mb-3 { margin-bottom: 0.75rem; }
            .p-4 { padding: 1rem; }
            .px-2 { padding-left: 0.5rem; padding-right: 0.5rem; }
            .py-1 { padding-top: 0.25rem; padding-bottom: 0.25rem; }
            .mr-1 { margin-right: 0.25rem; }
            .rounded-full { border-radius: 9999px; }
            .flex { display: flex; }
            .items-center { align-items: center; }
            .justify-between { justify-content: space-between; }
            .flex-wrap { flex-wrap: wrap; }
            .gap-1 { gap: 0.25rem; }
            .gap-2 { gap: 0.5rem; }
            .leading-relaxed { line-height: 1.5; }
            @media print {
              body { margin: 0; padding: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          ${previewContent}
          <script>
            window.onload = function() {
              window.print();
              window.close();
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleNext = () => {
    let isValid = true;
    if (step === 1) {
      isValid =
        form.profileInfo.fullname &&
        !validateName(form.profileInfo.fullname) &&
        form.profileInfo.designation &&
        !validateName(form.profileInfo.designation);
      if (!isValid) {
        setErrors({
          fullname: form.profileInfo.fullname
            ? validateName(form.profileInfo.fullname) || ""
            : "Full name is required",
          designation: form.profileInfo.designation
            ? validateName(form.profileInfo.designation) || ""
            : "Job title is required",
        });
      }
    } else if (step === 2) {
      isValid =
        form.contactInfo.email &&
        !validateEmail(form.contactInfo.email) &&
        form.contactInfo.phone &&
        !validatePhone(form.contactInfo.phone);
      if (!isValid) {
        setErrors({
          email: form.contactInfo.email
            ? validateEmail(form.contactInfo.email) || ""
            : "Email is required",
          phone: form.contactInfo.phone
            ? validatePhone(form.contactInfo.phone) || ""
            : "Phone is required",
        });
      }
    } else if (step === 3) {
      isValid = form.workExperience.every(
        (exp) => exp.company && exp.role && !validateName(exp.role)
      );
      if (!isValid) {
        const newErrors = {};
        form.workExperience.forEach((exp, index) => {
          if (!exp.company)
            newErrors[`workExperience-${index}-company`] =
              "Company is required";
          if (!exp.role || validateName(exp.role))
            newErrors[`workExperience-${index}-role`] =
              "Role is required and should not contain numbers or special characters";
        });
        setErrors(newErrors);
      }
    } else if (step === 4) {
      isValid = form.education.every(
        (edu) =>
          edu.degree &&
          edu.institution &&
          !validateName(edu.degree) &&
          !validateName(edu.institution)
      );
      if (!isValid) {
        const newErrors = {};
        form.education.forEach((edu, index) => {
          if (!edu.degree || validateName(edu.degree))
            newErrors[`education-${index}-degree`] =
              "Degree is required and should not contain numbers or special characters";
          if (!edu.institution || validateName(edu.institution))
            newErrors[`education-${index}-institution`] =
              "Institution is required and should not contain numbers or special characters";
        });
        setErrors(newErrors);
      }
    } else if (step === 5) {
      isValid = form.skills.every(
        (skill) => skill.name && !validateName(skill.name)
      );
      if (!isValid) {
        const newErrors = {};
        form.skills.forEach((skill, index) => {
          if (!skill.name || validateName(skill.name))
            newErrors[`skills-${index}-name`] =
              "Skill name is required and should not contain numbers or special characters";
        });
        setErrors(newErrors);
      }
    }
    if (isValid) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 1) setStep(step - 1);
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <PersonalInfoStep
            form={form}
            handleInputChange={handleInputChange}
            errors={errors}
            setErrors={setErrors}
          />
        );
      case 2:
        return (
          <ContactInfoStep
            form={form}
            handleInputChange={handleInputChange}
            errors={errors}
            setErrors={setErrors}
          />
        );
      case 3:
        return (
          <ArrayItemForm
            title="Work Experience"
            icon={<Briefcase className="mr-2" />}
            items={form.workExperience}
            onAdd={(item) => handleAddItem("workExperience", item)}
            onRemove={(index) => handleRemoveItem("workExperience", index)}
            onUpdate={(index, key, value) =>
              handleArrayInputChange("workExperience", index, key, value)
            }
            fields={[
              { key: "company", label: "Company", required: true },
              { key: "role", label: "Role", required: true },
              { key: "startDate", label: "Start Date", type: "date" },
              { key: "endDate", label: "End Date", type: "date" },
              { key: "description", label: "Description", type: "textarea" },
            ]}
            emptyItem={{
              company: "",
              role: "",
              startDate: "",
              endDate: "",
              description: "",
            }}
          />
        );
      case 4:
        return (
          <ArrayItemForm
            title="Education"
            icon={<Book className="mr-2" />}
            items={form.education}
            onAdd={(item) => handleAddItem("education", item)}
            onRemove={(index) => handleRemoveItem("education", index)}
            onUpdate={(index, key, value) =>
              handleArrayInputChange("education", index, key, value)
            }
            fields={[
              { key: "degree", label: "Degree", required: true },
              { key: "institution", label: "Institution", required: true },
              { key: "startDate", label: "Start Date", type: "date" },
              { key: "endDate", label: "End Date", type: "date" },
            ]}
            emptyItem={{
              degree: "",
              institution: "",
              startDate: "",
              endDate: "",
            }}
          />
        );
      case 5:
        return (
          <SkillsStep
            form={form}
            setForm={setForm}
            handleSkillAdd={handleSkillAdd}
            handleSkillRemove={handleSkillRemove}
          />
        );
      case 6:
        return (
          <ArrayItemForm
            title="Projects"
            icon={<Code className="mr-2" />}
            items={form.projects}
            onAdd={(item) => handleAddItem("projects", item)}
            onRemove={(index) => handleRemoveItem("projects", index)}
            onUpdate={(index, key, value) =>
              handleArrayInputChange("projects", index, key, value)
            }
            fields={[
              { key: "title", label: "Title" },
              { key: "description", label: "Description", type: "textarea" },
              { key: "github", label: "GitHub URL" },
              { key: "liveDemo", label: "Live Demo URL" },
            ]}
            emptyItem={{ title: "", description: "", github: "", liveDemo: "" }}
          />
        );
      case 7:
        return (
          <ArrayItemForm
            title="Certifications"
            icon={<Award className="mr-2" />}
            items={form.certifications}
            onAdd={(item) => handleAddItem("certifications", item)}
            onRemove={(index) => handleRemoveItem("certifications", index)}
            onUpdate={(index, key, value) =>
              handleArrayInputChange("certifications", index, key, value)
            }
            fields={[
              { key: "title", label: "Title", required: true },
              { key: "issuer", label: "Issuer", required: true },
              { key: "year", label: "Year" },
            ]}
            emptyItem={{ title: "", issuer: "", year: "" }}
          />
        );
      case 8:
        return (
          <ArrayItemForm
            title="Languages"
            icon={<Languages className="mr-2" />}
            items={form.languages}
            onAdd={(item) => handleAddItem("languages", item)}
            onRemove={(index) => handleRemoveItem("languages", index)}
            onUpdate={(index, key, value) =>
              handleArrayInputChange("languages", index, key, value)
            }
            fields={[
              { key: "name", label: "Language", required: true },
              { key: "progress", label: "Proficiency", type: "number" },
            ]}
            emptyItem={{ name: "", progress: 0 }}
          />
        );
      case 9:
        return (
          <ArrayItemForm
            title="Interests"
            icon={<Heart className="mr-2" />}
            items={form.interests}
            onAdd={(item) => handleAddItem("interests", item)}
            onRemove={(index) => handleRemoveItem("interests", index)}
            onUpdate={(index, key, value) =>
              handleArrayInputChange("interests", index, key, value)
            }
            fields={[{ key: "name", label: "Interest", required: true }]}
            emptyItem={{ name: "" }}
          />
        );
      case 10:
        return (
          <>
            <ColorPaletteSelector
              selectedPalette={selectedPalette}
              onPaletteChange={setSelectedPalette}
            />
            <TemplateSelector
              selectedTemplate={selectedTemplate}
              onTemplateChange={setSelectedTemplate}
            />
          </>
        );
      default:
        return null;
    }
  };

  const renderTemplate = () => {
    switch (selectedTemplate) {
      case 1:
        return (
          <Template1 form={form} palette={colorPalettes[selectedPalette]} />
        );
      case 2:
        return (
          <Template2 form={form} palette={colorPalettes[selectedPalette]} />
        );
      case 3:
        return (
          <Template3 form={form} palette={colorPalettes[selectedPalette]} />
        );
      case 4:
        return (
          <Template4 form={form} palette={colorPalettes[selectedPalette]} />
        );
      case 5:
        return (
          <Template5 form={form} palette={colorPalettes[selectedPalette]} />
        );
      case 6:
        return (
          <Template6 form={form} palette={colorPalettes[selectedPalette]} />
        );
      default:
        return (
          <Template1 form={form} palette={colorPalettes[selectedPalette]} />
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <header className="flex justify-between items-center px-6 py-4 bg-white shadow-sm sticky top-0 z-50">
        <h1
          className="text-xl font-bold text-black cursor-pointer"
          onClick={handleHeaderClick}
        >
          Resume Builder
        </h1>
        <div className="flex items-center gap-4">
          <img
            src={
              user?.profileImage ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                user?.fullname || "User"
              )}`
            }
            alt="avatar"
            className="w-10 h-10 rounded-full object-cover border"
          />
          <span className="text-sm font-medium text-gray-800">
            {user?.fullname || "User"}
          </span>
          <button
            onClick={handleLogout}
            className="px-3 py-1 bg-red-500 hover:text-black text-black text-sm rounded hover:bg-red-600"
          >
            Logout
          </button>
        </div>
      </header>
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-1/2">
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="flex justify-between items-center mb-6">
                <h1 className="text-2xl font-bold text-gray-800">
                  Resume Builder
                </h1>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setShowPreview(!showPreview)}
                    className="lg:hidden flex items-center px-4 py-2 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
                  >
                    {showPreview ? <EyeOff size={16} /> : <Eye size={16} />}
                    <span className="ml-2">
                      {showPreview ? "Hide" : "Show"} Preview
                    </span>
                  </button>
                </div>
              </div>
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-gray-600">
                    Step {step} of 10
                  </span>
                  <span className="text-sm text-gray-600">
                    {Math.round((step / 10) * 100)}%
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(step / 10) * 100}%` }}
                  ></div>
                </div>
              </div>
              {renderStep()}
              <div className="flex justify-between mt-6">
                <button
                  onClick={handleBack}
                  disabled={step === 1}
                  className="flex items-center px-6 py-2 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <ArrowLeft className="mr-2" size={16} /> Back
                </button>
                <div className="flex space-x-2">
                  {step < 10 ? (
                    <button
                      onClick={handleNext}
                      className="flex items-center px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
                    >
                      Next <ArrowRight className="ml-2" size={16} />
                    </button>
                  ) : (
                    <button
                      onClick={handleDownload}
                      className="flex items-center px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                    >
                      <Download className="mr-2" size={16} /> Download PDF
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
          <div
            className={`lg:w-1/2 ${showPreview ? "block" : "hidden lg:block"}`}
          >
            <div className="sticky top-8">
              <div className="rounded-lg p-6">
                <h2 className="text-xl font-bold mb-4 text-gray-800">
                  Preview
                </h2>
                <div ref={previewRef}>{renderTemplate()}</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
