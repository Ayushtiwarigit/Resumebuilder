import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import { fetchResumeById, updateResumeById } from '../../redux/slices/resumeSlice';
import ResumesStep from '../../components/ResumeSections/ResumesStep.jsx';
import { toast } from 'react-toastify';

const ResumeEditPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { resume } = useSelector((state) => state.resume);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchResume = async () => {
      try {
        await dispatch(fetchResumeById(id)).unwrap();
      } catch (err) {
        toast.error(err || 'Failed to fetch resume.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchResume();
  }, [dispatch, id]);

const handleSubmit = async (data) => {
  try {
    await dispatch(updateResumeById({ id, updatedData: data })).unwrap();
    toast.success('Resume updated successfully!');
    navigate('/dashboard');
  } catch (err) {
    toast.error(err || 'Failed to update resume.');
  }
};


  if (isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <ResumesStep
        open={true}
        onClose={() => navigate('/dashboard')}
        initialData={resume}
        onSubmit={handleSubmit}
        mode="update"
      />
    </div>
  );
};

export default ResumeEditPage;
