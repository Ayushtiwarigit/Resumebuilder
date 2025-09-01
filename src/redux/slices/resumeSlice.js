  import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
  import axios from 'axios';

  const BASE_URL = 'http://192.168.0.210:8080/api';

  // 🔄 CREATE Resume
  export const createResume = createAsyncThunk(
    'resume/createResume',
    async (titleData, { rejectWithValue }) => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.post(`${BASE_URL}/resumes/create`, titleData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        return res.data.data;
      } catch (error) {
        return rejectWithValue(error.response?.data?.message || 'Resume creation failed.');
      }
    }
  );

  // 📥 FETCH All Resumes
  export const fetchAllResumes = createAsyncThunk(
    'resume/fetchAllResumes',
    async (_, { rejectWithValue }) => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${BASE_URL}/resumes/all`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const updated = res.data.data.map((resume) => {
          const thumblink =
            resume.profileImage ||
            `https://ui-avatars.com/api/?name=${encodeURIComponent(
              resume.profileInfo?.fullname || 'User'
            )}`;
          return { ...resume, thumblink };
        });

        return updated;
      } catch (err) {
        return rejectWithValue(err.response?.data?.message || 'Failed to load resumes.');
      }
    }
  );

  // 🔍 FETCH Resume by ID
  export const fetchResumeById = createAsyncThunk(
    'resume/fetchResumeById',
    async (resumeId, { rejectWithValue }) => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.get(`${BASE_URL}/resumes/${resumeId}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        return res.data.data;
      } catch (error) {
        return rejectWithValue(error.response?.data?.message || 'Failed to fetch resume.');
      }
    }
  );

  // ✏️ UPDATE Resume By ID
  export const updateResumeById = createAsyncThunk(
    'resume/updateResumeById',
    async ({ id, updatedData }, { rejectWithValue }) => {
      try {
        const token = localStorage.getItem('token');
        const res = await axios.patch(`${BASE_URL}/resumes/${id}`, updatedData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        return res.data.data;
      } catch (error) {
        return rejectWithValue(error.response?.data?.message || 'Failed to update resume.');
      }
    }
  );

  // ❌ DELETE Resume By ID
  export const deleteResumeById = createAsyncThunk(
    'resume/deleteResumeById',
    async (id, { rejectWithValue }) => {
      try {
        const token = localStorage.getItem('token');
        await axios.delete(`${BASE_URL}/resumes/${id}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        return id; // only return the ID for state update
      } catch (error) {
        return rejectWithValue(error.response?.data?.message || 'Failed to delete resume.');
      }
    }
  );

  // 🧩 SLICE
  const resumeSlice = createSlice({
    name: 'resume',
    initialState: {
      resumes: [],
      resume: null,
      loading: false,
      error: null,
    },
    reducers: {
      clearResumes: (state) => {
        state.resumes = [];
        state.error = null;
      },
      resetResumeState: (state) => {
        state.resume = null;
        state.loading = false;
        state.error = null;
      },
    },
    extraReducers: (builder) => {
      builder
        // ✅ Create Resume
        .addCase(createResume.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(createResume.fulfilled, (state, action) => {
          state.loading = false;
          state.resume = action.payload;
          state.resumes.unshift({
            ...action.payload,
            thumblink:
              action.payload.profileImage ||
              `https://ui-avatars.com/api/?name=${encodeURIComponent(
                action.payload?.profileInfo?.fullname || 'User'
              )}`,
          });
        })
        .addCase(createResume.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload;
        })

        // ✅ Fetch All Resumes
        .addCase(fetchAllResumes.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(fetchAllResumes.fulfilled, (state, action) => {
          state.loading = false;
          state.resumes = action.payload;
        })
        .addCase(fetchAllResumes.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload;
        })

        // ✅ Fetch Resume by ID
        .addCase(fetchResumeById.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(fetchResumeById.fulfilled, (state, action) => {
          state.loading = false;
          state.resume = action.payload;
        })
        .addCase(fetchResumeById.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload;
        })

        // ✅ Update Resume By ID
        .addCase(updateResumeById.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(updateResumeById.fulfilled, (state, action) => {
          state.loading = false;
          state.resume = action.payload;

          const index = state.resumes.findIndex((r) => r._id === action.payload._id);
          if (index !== -1) {
            state.resumes[index] = {
              ...action.payload,
              thumblink:
                action.payload.profileImage ||
                `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  action.payload?.profileInfo?.fullname || 'User'
                )}`,
            };
          }
        })
        .addCase(updateResumeById.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload;
        })

        // ✅ Delete Resume By ID
        .addCase(deleteResumeById.pending, (state) => {
          state.loading = true;
          state.error = null;
        })
        .addCase(deleteResumeById.fulfilled, (state, action) => {
          state.loading = false;
          state.resumes = state.resumes.filter((resume) => resume._id !== action.payload);
        })
        .addCase(deleteResumeById.rejected, (state, action) => {
          state.loading = false;
          state.error = action.payload;
        });
    },
  });

  export const { clearResumes, resetResumeState } = resumeSlice.actions;
  export default resumeSlice.reducer;
