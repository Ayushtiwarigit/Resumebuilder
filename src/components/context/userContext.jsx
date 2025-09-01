import React, { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import {
  ArrowLeft, ArrowRight, CheckCircle, X, AlertCircle, Plus, User, Mail, Phone, MapPin,
  Linkedin, Github, Globe, Briefcase, Book, Code, Award, Languages, Heart, Calendar,
  Camera, Eye, Upload, Star, ExternalLink, Loader2
} from 'lucide-react';

const defaultData = {
  profileInfo: { fullname: '', designation: '', summary: '' },
  profileImage: '',
  contactInfo: { email: '', phone: '', location: '', linkedin: '', github: '', website: '' },
  workExperience: [{ company: '', role: '', startDate: '', endDate: '', description: '' }],
  education: [{ degree: '', institution: '', startDate: '', endDate: '' }],
  skills: [{ name: '', progress: 0 }],
  projects: [{ title: '', description: '', github: '', liveDemo: '' }],
  certifications: [{ title: '', issuer: '', year: '' }],
  languages: [{ name: '', progress: 0 }],
  interests: [{ name: '' }]
};

const MultiStepResumeModal = ({
  open = true,
  onClose = () => {},
  initialData = defaultData,
  onSubmit = (data) => console.log('Submit:', data),
  isLoading = false,
  existingResumeId = null,
  mode = 'create'
}) => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState({});
  const [stepErrors, setStepErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [touched, setTouched] = useState({});
  const previewRef = useRef();

  useEffect(() => {
    if (initialData && Object.keys(initialData).length > 0) {
      setFormData(initialData);
    }
  }, [initialData]);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePhone = (phone) => /^[\+]?[1-9][\d]{0,15}$/.test(phone.replace(/[\s\-\(\)]/g, ''));
  const validateURL = (url) => {
    if (!url) return true;
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  };

  const validateStep = (stepNum) => {
    const newErrors = {};
    switch (stepNum) {
      case 1:
        if (!formData.profileInfo.fullname.trim()) {
          newErrors.fullname = 'Full name is required';
        }
        if (!formData.profileInfo.designation.trim()) {
          newErrors.designation = 'Designation is required';
        }
        if (!formData.profileInfo.summary.trim()) {
          newErrors.summary = 'Professional summary is required';
        } else if (formData.profileInfo.summary.length < 50) {
          newErrors.summary = 'Summary should be at least 50 characters';
        }
        break;
      case 2:
        if (!formData.contactInfo.email.trim()) {
          newErrors.email = 'Email is required';
        } else if (!validateEmail(formData.contactInfo.email)) {
          newErrors.email = 'Please enter a valid email address';
        }
        if (!formData.contactInfo.phone.trim()) {
          newErrors.phone = 'Phone number is required';
        } else if (!validatePhone(formData.contactInfo.phone)) {
          newErrors.phone = 'Please enter a valid phone number';
        }
        if (!formData.contactInfo.location.trim()) {
          newErrors.location = 'Location is required';
        }
        if (formData.contactInfo.linkedin && !validateURL(formData.contactInfo.linkedin)) {
          newErrors.linkedin = 'Please enter a valid LinkedIn URL';
        }
        if (formData.contactInfo.github && !validateURL(formData.contactInfo.github)) {
          newErrors.github = 'Please enter a valid GitHub URL';
        }
        if (formData.contactInfo.website && !validateURL(formData.contactInfo.website)) {
          newErrors.website = 'Please enter a valid website URL';
        }
        break;
      case 3:
        const hasValidExp = formData.workExperience.some(exp =>
          exp.company.trim() && exp.role.trim() && exp.startDate && exp.description.trim()
        );
        if (!hasValidExp) {
          newErrors.workExperience = 'At least one complete work experience is required';
        }
        break;
      case 4:
        const hasValidEdu = formData.education.some(edu =>
          edu.degree.trim() && edu.institution.trim() && edu.startDate
        );
        if (!hasValidEdu) {
          newErrors.education = 'At least one education entry is required';
        }
        break;
      case 5:
        const hasValidSkills = formData.skills.some(skill =>
          skill.name.trim() && skill.progress > 0
        );
        if (!hasValidSkills) {
          newErrors.skills = 'At least one skill is required';
        }
        break;
      default:
        break;
    }
    setErrors(newErrors);
    setStepErrors({ ...stepErrors, [stepNum]: Object.keys(newErrors).length > 0 });
    return Object.keys(newErrors).length === 0;
  };

  const validateAllSteps = () => {
    const allErrors = {};
    const allStepErrors = {};
    for (let i = 1; i <= 9; i++) {
      const stepValid = validateStep(i);
      if (!stepValid) {
        allStepErrors[i] = true;
        allErrors[`step${i}`] = `Step ${i} has validation errors`;
      }
    }
    setStepErrors(allStepErrors);
    return Object.keys(allStepErrors).length === 0;
  };

  const handleChange = (section, index, field, value) => {
    const updated = [...formData[section]];
    updated[index][field] = value;
    setFormData({ ...formData, [section]: updated });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const handleObjectChange = (section, field, value) => {
    setFormData({ ...formData, [section]: { ...formData[section], [field]: value } });
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const handleDirectChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  const addItem = (section, item) => {
    setFormData({ ...formData, [section]: [...formData[section], item] });
  };

  const removeItem = (section, index) => {
    const updated = [...formData[section]];
    updated.splice(index, 1);
    setFormData({ ...formData, [section]: updated });
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step === 1) onClose();
    else setStep(step - 1);
  };

  const handleDownload = async () => {
    const input = previewRef.current;
    const canvas = await html2canvas(input);
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF();
    pdf.addImage(imgData, 'PNG', 0, 0);
    pdf.save('resume.pdf');
  };

  const submitResume = async () => {
    if (!validateAllSteps()) {
      const firstErrorStep = Object.keys(stepErrors).find(step => stepErrors[step]);
      if (firstErrorStep) {
        setStep(parseInt(firstErrorStep));
        return;
      }
    }
    setIsSubmitting(true);
    try {
      const cleanedData = {
        ...formData,
        workExperience: formData.workExperience.filter(exp =>
          exp.company.trim() || exp.role.trim() || exp.description.trim()
        ),
        education: formData.education.filter(edu =>
          edu.degree.trim() || edu.institution.trim()
        ),
        skills: formData.skills.filter(skill => skill.name.trim()),
        projects: formData.projects.filter(project =>
          project.title.trim() || project.description.trim()
        ),
        certifications: formData.certifications.filter(cert =>
          cert.title.trim() || cert.issuer.trim()
        ),
        languages: formData.languages.filter(lang => lang.name.trim()),
        interests: formData.interests.filter(interest => interest.name.trim())
      };
      await onSubmit(cleanedData);
      console.log('Resume submitted successfully!');
      setShowPreview(true);
    } catch (error) {
      console.error('Error submitting resume:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        handleDirectChange('profileImage', event.target.result);
      };
      reader.readAsDataURL(file);
    }
  };

  if (!open) return null;

  const renderError = (field) => {
    if (errors[field]) {
      return (
        <div className="flex items-center gap-1 text-red-500 text-sm mt-1">
          <AlertCircle size={14} />
          {errors[field]}
        </div>
      );
    }
    return null;
  };

  const inputClass = (field) => `w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-colors ${errors[field] ? 'border-red-500' : 'border-gray-300'}`;

  const labeledInput = (label, value, onChange, type = 'text', field, placeholder, icon = null) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-gray-700 flex items-center gap-2">
        {icon && <span className="text-gray-500">{icon}</span>}
        {label}
      </label>
      <div className="relative">
        {type === 'textarea' ? (
          <textarea
            className={inputClass(field)}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
            rows={4}
          />
        ) : type === 'date' ? (
          <div className="relative">
            <input
              type="date"
              className={inputClass(field)}
              value={value}
              onChange={onChange}
            />
            <Calendar className="absolute right-3 top-3 text-gray-400" size={20} />
          </div>
        ) : (
          <input
            type={type}
            className={inputClass(field)}
            placeholder={placeholder}
            value={value}
            onChange={onChange}
          />
        )}
      </div>
      {renderError(field)}
    </div>
  );

  const renderDynamicList = (section, fields, icon, title) => (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-lg font-semibold text-gray-800">
        {icon}
        {title}
      </div>
      {errors[section] && (
        <div className="flex items-center gap-2 text-red-500 text-sm bg-red-50 p-3 rounded-lg">
          <AlertCircle size={16} />
          {errors[section]}
        </div>
      )}
      {formData[section].map((item, i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {fields.map((field) => (
              <div key={field} className={field === 'description' ? 'md:col-span-2' : ''}>
                {field === 'progress' ? (
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-gray-700">Progress (%)</label>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min="0"
                        max="100"
                        value={item[field] || 0}
                        onChange={(e) => handleChange(section, i, field, parseInt(e.target.value))}
                        className="flex-1"
                      />
                      <span className="text-sm font-medium text-gray-600 w-12">{item[field] || 0}%</span>
                    </div>
                  </div>
                ) : (
                  labeledInput(
                    field.charAt(0).toUpperCase() + field.slice(1).replace(/([A-Z])/g, ' $1'),
                    item[field] || '',
                    (e) => handleChange(section, i, field, e.target.value),
                    field.includes('Date') ? 'date' : field === 'description' ? 'textarea' : 'text',
                    field,
                    `Enter ${field.replace(/([A-Z])/g, ' $1').toLowerCase()}`,
                    field.includes('Date') ? <Calendar size={16} /> : null
                  )
                )}
              </div>
            ))}
          </div>
          <button
            onClick={() => removeItem(section, i)}
            className="mt-4 text-red-600 hover:text-red-800 flex items-center gap-1 px-3 py-2 rounded-lg hover:bg-red-50 transition-colors"
          >
            <X size={16} /> Remove
          </button>
        </div>
      ))}
      <button
        onClick={() => addItem(section, fields.reduce((acc, field) => ({ ...acc, [field]: field === 'progress' ? 0 : '' }), {}))}
        className="w-full text-indigo-600 hover:text-indigo-800 flex items-center justify-center gap-2 py-4 border-2 border-dashed border-indigo-200 rounded-xl hover:bg-indigo-50 hover:border-indigo-300 transition-all"
      >
        <Plus size={20} /> Add {title.slice(0, -1)}
      </button>
    </div>
  );

  const renderPreview = () => (
    <div ref={previewRef} className="bg-white p-6 rounded-xl shadow-lg h-full overflow-y-auto">
      <div className="text-center border-b pb-6 mb-6">
        {formData.profileImage && (
          <img
            src={formData.profileImage}
            alt="Profile"
            className="w-24 h-24 rounded-full mx-auto mb-4 object-cover border-4 border-indigo-100"
          />
        )}
        <h2 className="text-2xl font-bold text-gray-800">{formData.profileInfo.fullname || 'Your Name'}</h2>
        <p className="text-lg text-indigo-600 mb-2">{formData.profileInfo.designation || 'Your Designation'}</p>
        <p className="text-gray-600 text-sm">{formData.profileInfo.summary || 'Your professional summary...'}</p>
      </div>
      {(formData.contactInfo.email || formData.contactInfo.phone || formData.contactInfo.location) && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Mail size={18} /> Contact
          </h3>
          <div className="space-y-2 text-sm">
            {formData.contactInfo.email && <p className="flex items-center gap-2"><Mail size={14} /> {formData.contactInfo.email}</p>}
            {formData.contactInfo.phone && <p className="flex items-center gap-2"><Phone size={14} /> {formData.contactInfo.phone}</p>}
            {formData.contactInfo.location && <p className="flex items-center gap-2"><MapPin size={14} /> {formData.contactInfo.location}</p>}
            {formData.contactInfo.linkedin && <p className="flex items-center gap-2"><Linkedin size={14} /> LinkedIn</p>}
            {formData.contactInfo.github && <p className="flex items-center gap-2"><Github size={14} /> GitHub</p>}
            {formData.contactInfo.website && <p className="flex items-center gap-2"><Globe size={14} /> Website</p>}
          </div>
        </div>
      )}
      {formData.workExperience.some(exp => exp.company) && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Briefcase size={18} /> Experience
          </h3>
          {formData.workExperience.map((exp, i) => exp.company && (
            <div key={i} className="mb-4 pb-4 border-b border-gray-200 last:border-b-0">
              <h4 className="font-medium text-gray-800">{exp.role}</h4>
              <p className="text-indigo-600 text-sm">{exp.company}</p>
              <p className="text-xs text-gray-500 mb-2">{exp.startDate} - {exp.endDate || 'Present'}</p>
              <p className="text-sm text-gray-600">{exp.description}</p>
            </div>
          ))}
        </div>
      )}
      {formData.education.some(edu => edu.degree) && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Book size={18} /> Education
          </h3>
          {formData.education.map((edu, i) => edu.degree && (
            <div key={i} className="mb-4 pb-4 border-b border-gray-200 last:border-b-0">
              <h4 className="font-medium text-gray-800">{edu.degree}</h4>
              <p className="text-indigo-600 text-sm">{edu.institution}</p>
              <p className="text-xs text-gray-500">{edu.startDate} - {edu.endDate || 'Present'}</p>
            </div>
          ))}
        </div>
      )}
      {formData.skills.some(skill => skill.name) && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Code size={18} /> Skills
          </h3>
          <div className="space-y-2">
            {formData.skills.map((skill, i) => skill.name && (
              <div key={i} className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700 w-24">{skill.name}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-indigo-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${skill.progress}%` }}
                  />
                </div>
                <span className="text-xs text-gray-500 w-10">{skill.progress}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {formData.projects.some(project => project.title) && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Code size={18} /> Projects
          </h3>
          {formData.projects.map((project, i) => project.title && (
            <div key={i} className="mb-4 pb-4 border-b border-gray-200 last:border-b-0">
              <h4 className="font-medium text-gray-800">{project.title}</h4>
              <p className="text-sm text-gray-600 mb-2">{project.description}</p>
              <div className="flex gap-2">
                {project.github && (
                  <a href={project.github} className="text-xs text-indigo-600 flex items-center gap-1">
                    <Github size={12} /> GitHub
                  </a>
                )}
                {project.liveDemo && (
                  <a href={project.liveDemo} className="text-xs text-indigo-600 flex items-center gap-1">
                    <ExternalLink size={12} /> Live Demo
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      {formData.certifications.some(cert => cert.title) && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Award size={18} /> Certifications
          </h3>
          {formData.certifications.map((cert, i) => cert.title && (
            <div key={i} className="mb-4 pb-4 border-b border-gray-200 last:border-b-0">
              <h4 className="font-medium text-gray-800">{cert.title}</h4>
              <p className="text-indigo-600 text-sm">{cert.issuer}</p>
              <p className="text-xs text-gray-500">{cert.year}</p>
            </div>
          ))}
        </div>
      )}
      {formData.languages.some(lang => lang.name) && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Languages size={18} /> Languages
          </h3>
          <div className="space-y-2">
            {formData.languages.map((lang, i) => lang.name && (
              <div key={i} className="flex items-center gap-3">
                <span className="text-sm font-medium text-gray-700 w-24">{lang.name}</span>
                <div className="flex-1 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-green-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${lang.progress}%` }}
                  />
                </div>
                <span className="text-xs text-gray-500 w-10">{lang.progress}%</span>
              </div>
            ))}
          </div>
        </div>
      )}
      {formData.interests.some(interest => interest.name) && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <Heart size={18} /> Interests
          </h3>
          <div className="flex flex-wrap gap-2">
            {formData.interests.map((interest, i) => interest.name && (
              <span key={i} className="bg-indigo-100 text-indigo-800 px-3 py-1 rounded-full text-sm">
                {interest.name}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  const renderFields = () => {
    switch (step) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Personal Information</h3>
              <p className="text-gray-600">Let's start with your basic information</p>
            </div>
            <div className="flex justify-center mb-6">
              <div className="relative">
                <div className="w-32 h-32 rounded-full bg-gray-100 border-4 border-dashed border-gray-300 flex items-center justify-center overflow-hidden">
                  {formData.profileImage ? (
                    <img src={formData.profileImage} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    <Camera size={32} className="text-gray-400" />
                  )}
                </div>
                <label className="absolute bottom-0 right-0 bg-indigo-600 text-white rounded-full p-2 cursor-pointer hover:bg-indigo-700 transition-colors">
                  <Upload size={16} />
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-6">
              {labeledInput('Full Name', formData.profileInfo.fullname, (e) => handleObjectChange('profileInfo', 'fullname', e.target.value), 'text', 'fullname', 'Enter your full name', <User size={16} />)}
              {labeledInput('Designation', formData.profileInfo.designation, (e) => handleObjectChange('profileInfo', 'designation', e.target.value), 'text', 'designation', 'e.g., Full Stack Developer', <Briefcase size={16} />)}
              {labeledInput('Professional Summary', formData.profileInfo.summary, (e) => handleObjectChange('profileInfo', 'summary', e.target.value), 'textarea', 'summary', 'Write a brief summary about your professional experience and goals (minimum 50 characters)')}
            </div>
          </div>
        );
      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Contact Information</h3>
              <p className="text-gray-600">How can employers reach you?</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {labeledInput('Email Address', formData.contactInfo.email, (e) => handleObjectChange('contactInfo', 'email', e.target.value), 'email', 'email', 'your.email@example.com', <Mail size={16} />)}
              {labeledInput('Phone Number', formData.contactInfo.phone, (e) => handleObjectChange('contactInfo', 'phone', e.target.value), 'tel', 'phone', '+1 (555) 123-4567', <Phone size={16} />)}
              {labeledInput('Location', formData.contactInfo.location, (e) => handleObjectChange('contactInfo', 'location', e.target.value), 'text', 'location', 'City, State, Country', <MapPin size={16} />)}
              {labeledInput('LinkedIn Profile', formData.contactInfo.linkedin, (e) => handleObjectChange('contactInfo', 'linkedin', e.target.value), 'url', 'linkedin', 'https://linkedin.com/in/yourprofile', <Linkedin size={16} />)}
              {labeledInput('GitHub Profile', formData.contactInfo.github, (e) => handleObjectChange('contactInfo', 'github', e.target.value), 'url', 'github', 'https://github.com/yourusername', <Github size={16} />)}
              {labeledInput('Personal Website', formData.contactInfo.website, (e) => handleObjectChange('contactInfo', 'website', e.target.value), 'url', 'website', 'https://yourwebsite.com', <Globe size={16} />)}
            </div>
          </div>
        );
      case 3:
        return renderDynamicList('workExperience', ['company', 'role', 'startDate', 'endDate', 'description'], <Briefcase size={20} />, 'Work Experience');
      case 4:
        return renderDynamicList('education', ['degree', 'institution', 'startDate', 'endDate'], <Book size={20} />, 'Education');
      case 5:
        return renderDynamicList('skills', ['name', 'progress'], <Code size={20} />, 'Skills');
      case 6:
        return renderDynamicList('projects', ['title', 'description', 'github', 'liveDemo'], <Code size={20} />, 'Projects');
      case 7:
        return renderDynamicList('certifications', ['title', 'issuer', 'year'], <Award size={20} />, 'Certifications');
      case 8:
        return renderDynamicList('languages', ['name', 'progress'], <Languages size={20} />, 'Languages');
      case 9:
        return renderDynamicList('interests', ['name'], <Heart size={20} />, 'Interests');
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white w-full max-w-7xl rounded-2xl shadow-2xl flex h-[90vh] overflow-hidden">
        <div className="flex-1 flex flex-col">
          <div className="flex justify-between items-center p-6 border-b bg-gradient-to-r from-indigo-50 to-purple-50">
            <h2 className="text-2xl font-bold text-gray-800">
              {mode === 'update' ? 'Update Resume' : 'Create Resume'}
            </h2>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowPreview(!showPreview)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <Eye size={18} />
                {showPreview ? 'Hide Preview' : 'Show Preview'}
              </button>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 transition-colors"
              >
                <X size={24} />
              </button>
            </div>
          </div>
          <div className="flex justify-between p-6">
            {Array.from({ length: 9 }).map((_, index) => (
              <div key={index} className="flex items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step > index + 1
                      ? 'bg-green-500 text-white'
                      : step === index + 1
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-200 text-gray-500'
                  }`}
                >
                  {step > index + 1 ? <CheckCircle size={16} /> : index + 1}
                </div>
                {index < 8 && (
                  <div
                    className={`flex-1 h-1 mx-2 ${
                      step > index + 1 ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex-1 overflow-y-auto p-6">
            {renderFields()}
          </div>
          <div className="flex justify-between p-6 border-t">
            <button
              onClick={handleBack}
              className="flex items-center gap-2 px-6 py-3 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
            >
              <ArrowLeft size={18} />
              {step === 1 ? 'Cancel' : 'Back'}
            </button>
            {step < 9 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Next
                <ArrowRight size={18} />
              </button>
            ) : (
              <div className="flex gap-4">
                <button
                  onClick={submitResume}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:bg-green-400"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="animate-spin" size={18} />
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Resume
                      <Star size={18} />
                    </>
                  )}
                </button>
                {showPreview && (
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    <Star size={18} /> Download Resume
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
        {showPreview && (
          <div className="w-96 bg-gray-50 border-l">
            <div className="p-6 border-b bg-gradient-to-r from-indigo-50 to-purple-50">
              <h3 className="text-xl font-bold text-gray-800">Resume Preview</h3>
            </div>
            <div className="p-6 h-[calc(90vh-120px)] overflow-y-auto">
              {renderPreview()}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MultiStepResumeModal;
------------------------
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchUserFromToken, logout } from '../../redux/slices/authSlice';
import { fetchAllResumes, deleteResumeById, createResume } from '../../redux/slices/resumeSlice';
import { useNavigate } from 'react-router-dom';
import CreateResumeCard from '../../components/ResumeSections/CreateResumeCard.jsx';
import MultiStepResumeModal from '../../components/layouts/MultiStepResumeModal.jsx';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, loading, token } = useSelector((state) => state.auth);
  const { resumes, loading: resumeLoading } = useSelector((state) => state.resume);

  const [openAuthModal, setOpenAuthModal] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [openMenuId, setOpenMenuId] = useState(null);
  const [selectedTemplate, setSelectedTemplate] = useState('modern-professional');

  useEffect(() => {
    if (token) {
      dispatch(fetchUserFromToken());
      dispatch(fetchAllResumes());
    }
  }, [dispatch, token]);

  const getAvatarUrl = (profile) => {
    if (!profile) return 'https://via.placeholder.com/150';
    return profile.startsWith('http')
      ? profile
      : `http://192.168.0.210:8080${profile}`;
  };

  const handleLogout = () => {
    dispatch(logout());
    navigate('/');
  };

  const toggleMenu = (resumeId) => {
    setOpenMenuId(openMenuId === resumeId ? null : resumeId);
  };

  const handleDeleteResume = (resumeId) => {
    dispatch(deleteResumeById(resumeId))
      .unwrap()
      .then(() => toast.success('Resume deleted successfully!'))
      .catch((error) => toast.error(`Failed to delete resume: ${error}`));
  };




  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <header className="flex justify-between items-center mb-16">
          <div className="text-2xl font-bold text-dark-700">Resume Builder</div>
          {loading ? (
            <p>Loading...</p>
          ) : user ? (
            <div className="flex items-center gap-4">
              <span className="text-xl font-medium text-purple-700">{user.fullname}</span>
              <div className="w-10 h-10 rounded-full overflow-hidden border">
                <img
                  src={getAvatarUrl(user?.profile)}
                  alt="Avatar"
                  className="w-full h-full object-cover"
                />
              </div>
              <button
                onClick={handleLogout}
                className="bg-red-500 text-white text-sm px-4 py-2 rounded-lg hover:bg-red-600 transition"
              >
                Logout
              </button>
            </div>
          ) : (
            <button
              className="bg-purple-100 text-sm font-semibold text-black px-7 py-2.5 rounded-lg hover:bg-gray-800 hover:text-white transition-colors cursor-pointer"
              onClick={() => setOpenAuthModal(true)}
            >
              Login / Signup
            </button>
          )}
        </header>

        {/* Main Content: Sidebar + Resume Cards */}
        <div className="flex flex-col md:flex-row gap-6">
          {/* Resume Cards */}
          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* + Create Resume Card */}
            <CreateResumeCard onClick={() => setShowModal(true)} />

            {/* Resume List */}
            {resumeLoading ? (
              <p className="text-gray-600">Loading resumes...</p>
            ) : resumes.length === 0 ? (
              <p className="text-gray-600">No resumes found. Start by creating one!</p>
            ) : (
              resumes.map((resume) => (
                <div
  key={resume._id}
  className="group relative cursor-pointer bg-white rounded-lg shadow p-4 hover:shadow-md transition duration-200"
  onClick={() => handleResumeSelect(resume)}
>
  <div>
    <img
      src={resume.thumblink}
      alt="Resume Thumbnail"
      className="w-full h-40 object-cover rounded mb-4"
    />
  </div>
  <div className="flex justify-between items-center">
    <div>
      <h3 className="text-lg font-semibold text-gray-800">{resume.title}</h3>
      <p className="text-sm text-gray-500">
        Last updated on:{' '}
        {new Date(resume.updatedAt).toLocaleDateString('en-IN', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })}
      </p>
    </div>
    <div className="relative">
      <button
        onClick={(e) => {
          e.stopPropagation();
          toggleMenu(resume._id);
        }}
        className="text-gray-500 hover:text-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 5v.01M12 12v.01M12 19v.01"
          />
        </svg>
      </button>
      {openMenuId === resume._id && (
        <div className="absolute right-0 mt-2 w-48 bg-white border rounded-lg shadow-lg z-10">
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleDeleteResume(resume._id);
              setOpenMenuId(null);
            }}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Delete
          </button>
        </div>
      )}
    </div>
  </div>
</div>

              ))
            )}
          </div>

          {/* Template Selector Sidebar */}
          <div className="w-full md:w-64 bg-white p-4 rounded-lg shadow">
            <h3 className="text-lg font-semibold mb-4">Templates</h3>
            <div className="space-y-2">
              {[
                'modern-professional',
                'clean-minimal',
                'creative-design',
                'corporate',
                'elegant',
                'tech-focused',
              ].map((template) => (
                <button
                  key={template}
                  onClick={() => setSelectedTemplate(template)}
                  className={`w-full text-left px-4 py-2 rounded ${
                    selectedTemplate === template
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-200 hover:bg-gray-300'
                  }`}
                >
                  {template.replace(/-/g, ' ').replace(/\b\w/g, (l) => l.toUpperCase())}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Auth Modal */}
      {openAuthModal && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
            <h3 className="text-xl font-bold mb-4">Auth Modal</h3>
            <button
              onClick={() => setOpenAuthModal(false)}
              className="mt-4 text-sm text-blue-600 underline"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Resume Creation Modal */}
      {showModal && (
        <MultiStepResumeModal
          open={showModal}
          onClose={() => setShowModal(false)}
          onCreate={handleResumeCreate}
        />
      )}

      <ToastContainer />
    </div>
  );
};

export default Dashboard;

