import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import {
  fetchTasksAPI,
  createTaskAPI,
  updateTaskAPI,
  deleteTaskAPI,
} from "./taskAPI";

const initialState = {
  list: [],
  loading: false,
  totalCount: 0,
};

export const fetchTasks = createAsyncThunk(
  "tasks/fetch",
  fetchTasksAPI
);

export const createTask = createAsyncThunk(
  "tasks/create",
  createTaskAPI
);

export const updateTask = createAsyncThunk(
  "tasks/update",
  async ({ projectId, taskId, data }) =>
    await updateTaskAPI({ projectId, taskId, data })
);

export const deleteTask = createAsyncThunk(
  "tasks/delete",
  async ({ projectId, taskId }) =>
    await deleteTaskAPI({ projectId, taskId })
);

const taskSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    clearTasks: (state) => {
      state.list = [];
      state.totalCount = 0;
    },
  },
  extraReducers: (builder) => {
    builder
      // ======================
      // FETCH TASKS
      // ======================
      .addCase(fetchTasks.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        state.loading = false;

        /**
         * 🔑 KEY FIX
         * Board view → array response
         * List view  → paginated response
         */
        if (Array.isArray(action.payload)) {
          // BOARD VIEW (no pagination)
          state.list = action.payload;
          state.totalCount = action.payload.length;
        } else {
          // LIST VIEW (paginated)
          state.list = action.payload.results || [];
          state.totalCount = action.payload.count || 0;
        }
      })

      // ======================
      // CREATE TASK
      // ======================
      .addCase(createTask.fulfilled, (state, action) => {
        state.list.unshift(action.payload);
        state.totalCount += 1;
      })

      // ======================
      // UPDATE TASK
      // ======================
      .addCase(updateTask.fulfilled, (state, action) => {
        const index = state.list.findIndex(
          (t) => t.id === action.payload.id
        );
        if (index !== -1) {
          state.list[index] = action.payload;
        }
      })

      // ======================
      // DELETE TASK
      // ======================
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.list = state.list.filter(
          (t) => t.id !== action.payload
        );
        state.totalCount -= 1;
      });
  },
});

export const { clearTasks } = taskSlice.actions;
export default taskSlice.reducer;
