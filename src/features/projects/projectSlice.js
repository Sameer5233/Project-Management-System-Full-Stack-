import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchProjectsAPI,
  createProjectAPI,
  updateProjectAPI,
  deleteProjectAPI,
} from "./projectAPI";

const initialState = {
  list: [],
  loading: false,
  error: null,
};

// FETCH
export const fetchProjects = createAsyncThunk(
  "projects/fetch",
  async () => await fetchProjectsAPI()
);

// CREATE
export const createProject = createAsyncThunk(
  "projects/create",
  async (data) => await createProjectAPI(data)
);

// UPDATE (fixed)
export const updateProject = createAsyncThunk(
  "projects/update",
  async ({ id, data }) => await updateProjectAPI({ id, data })
);

// DELETE
export const deleteProject = createAsyncThunk(
  "projects/delete",
  async (id) => await deleteProjectAPI(id)
);

const projectSlice = createSlice({
  name: "projects",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // FETCH
      .addCase(fetchProjects.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProjects.fulfilled, (state, action) => {
        state.loading = false;
        state.list = action.payload;
      })

      // CREATE
      .addCase(createProject.fulfilled, (state, action) => {
        state.list.push(action.payload);
      })

      // UPDATE
      .addCase(updateProject.fulfilled, (state, action) => {
        const index = state.list.findIndex(
          (p) => p.id === action.payload.id
        );
        if (index !== -1) {
          state.list[index] = action.payload;
        }
      })

      // DELETE
      .addCase(deleteProject.fulfilled, (state, action) => {
        state.list = state.list.filter(
          (p) => p.id !== action.payload
        );
      });
  },
});

export default projectSlice.reducer;
