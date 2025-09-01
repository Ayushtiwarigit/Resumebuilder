import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import EditResumeForm from '../ResumeEditPage.jsx';

const EditResumePage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [resumeData, setResumeData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchResumeData = async () => {
      try {
        const token = localStorage.getItem('token');
        const response = await axios.get(`http://192.168.0.210:8080/api/resumes/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setResumeData(response.data.data);
      } catch (error) {
        console.error('Error fetching resume data:', error);
        toast.error('Error fetching resume data. Please try again.');
      } finally {
        setLoading(false);
      }
    };

    fetchResumeData();
  }, [id]);

  const handleUpdateResume = async (updatedData) => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.patch(
        `http://192.168.0.210:8080/api/resumes/${id}`,
        updatedData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (response.data.success) {
        toast.success('Resume updated successfully!');
        navigate('/dashboard');
      } else {
        toast.error('Error updating resume. Please try again.');
      }
    } catch (error) {
      console.error('Error updating resume:', error);
      toast.error('Error updating resume. Please try again.');
    }
  };

  if (loading) return <p className="p-4">Loading...</p>;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <ToastContainer />
      {resumeData && (
        <EditResumeForm initialData={resumeData} onSubmit={handleUpdateResume} />
      )}
    </div>
  );
};

export default EditResumePage;
