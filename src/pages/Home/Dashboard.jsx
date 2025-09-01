import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchUserFromToken, logout } from "../../redux/slices/authSlice";
import {
  fetchAllResumes,
  deleteResumeById,
} from "../../redux/slices/resumeSlice";
import { useNavigate } from "react-router-dom";
import CreateResumeCard from "../Home/CreateResumeCard.jsx";
import CreateResumeModal from "../Home/CreateResumeModal.jsx";
import { toast } from "react-toastify";

const Dashboard = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);
  const { resumes } = useSelector((state) => state.resume);

  const [openModal, setOpenModal] = useState(false);
  const [menuOpenId, setMenuOpenId] = useState(null);
  const [showConfirmationDialog, setShowConfirmationDialog] = useState(false);
  const [resumeToDelete, setResumeToDelete] = useState(null);

  useEffect(() => {
    dispatch(fetchUserFromToken());
    dispatch(fetchAllResumes());
  }, [dispatch]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  const handleDeleteClick = (id) => {
    setResumeToDelete(id);
    setShowConfirmationDialog(true);
  };

  const handleDeleteConfirm = async () => {
    if (!resumeToDelete) return;
    try {
      await dispatch(deleteResumeById(resumeToDelete)).unwrap();
      toast.success("Resume deleted successfully!");
    } catch (err) {
      toast.error(err || "Failed to delete resume.");
    } finally {
      setShowConfirmationDialog(false);
      setResumeToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowConfirmationDialog(false);
    setResumeToDelete(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 font-sans">
      {/* Header */}
      <header className="flex justify-between items-center px-6 py-4 bg-white shadow-md sticky top-0 z-50">
        <h1 className="text-2xl font-bold text-gray-800">🎯 Resume Builder</h1>
        <div className="flex items-center gap-4">
          <img
            src={
              user?.profileImage ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                user?.fullname || "User"
              )}`
            }
            alt="avatar"
            className="w-10 h-10 rounded-full border object-cover"
          />
          <span className="text-sm font-medium text-gray-700">
            {user?.fullname || "User"}
          </span>
          <button
            onClick={handleLogout}
            className="px-4 py-2 text-sm bg-red-500 text-white rounded hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-10">
        <section className="bg-white rounded-xl shadow p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl md:text-2xl font-semibold text-gray-800">
              Your Resumes
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
            <CreateResumeCard onClick={() => setOpenModal(true)} />

            {resumes.map((resume) => (
  <div
    key={resume._id}
    onClick={() => navigate(`/resume/${resume._id}`)}
    className="relative group bg-white border border-gray-200 hover:shadow-xl hover:border-blue-400 transition-all duration-200 rounded-xl overflow-hidden cursor-pointer"
  >
    {/* Image */}
    <img
      src={resume.thumblink}
      alt={resume.title}
      className="w-full h-40 object-cover"
    />

    {/* Triple Dot Menu */}
    <div
      className="absolute top-3 right-3 z-10"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        onClick={() =>
          setMenuOpenId(menuOpenId === resume._id ? null : resume._id)
        }
        className="text-gray-600 hover:text-black p-1 rounded-full hover:bg-gray-100"
      >
        &#8942;
      </button>

      {menuOpenId === resume._id && (
        <div className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded shadow-md z-50">
          <button
            onClick={() => handleDeleteClick(resume._id)}
            className="w-full px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
          >
            Delete
          </button>
        </div>
      )}
    </div>

    {/* Card Body with color */}
    <div className="p-4 bg-gray-50 group-hover:bg-blue-50 transition-colors duration-300">
      <div className="flex justify-between items-center">
        <h3 className="text-sm font-semibold text-gray-800 truncate">
          {resume.title}
        </h3>
        <span className="text-xs text-gray-500">
          {new Date(resume.updatedAt).toLocaleDateString()}
        </span>
      </div>
    </div>
  </div>
))}

          </div>
        </section>
      </main>

      {/* Create Resume Modal */}
      <CreateResumeModal
        isOpen={openModal}
        onClose={() => setOpenModal(false)}
      />

      {/* Confirmation Dialog */}
      {showConfirmationDialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
          <div className="bg-white rounded-lg shadow-xl p-6 max-w-sm w-full space-y-4">
            <h3 className="text-lg font-semibold text-gray-800">
              Confirm Deletion
            </h3>
            <p className="text-sm text-gray-600">
              Are you sure you want to delete this resume?
            </p>
            <div className="flex justify-end gap-3 pt-4">
              <button
                onClick={handleDeleteCancel}
                className="px-4 py-2 text-sm text-gray-600 hover:text-gray-800 rounded hover:bg-gray-100 transition"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-red-500 text-white text-sm rounded hover:bg-red-600 transition"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
