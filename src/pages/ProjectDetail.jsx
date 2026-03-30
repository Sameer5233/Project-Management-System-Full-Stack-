import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchTasks,
  createTask,
  updateTask,
  deleteTask,
} from "../features/tasks/taskSlice";
import { useEffect, useState } from "react";
import Navbar from "../components/Navbar";
import "./ProjectDetail.css";

function ProjectDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  /* 🔹 ROUTE PROTECTION */
  useEffect(() => {
    if (!location.state?.fromDashboard) {
      navigate("/dashboard", { replace: true });
    }
  }, [location, navigate]);

  /* 🔹 REDUX STATE */
  const { list = [], loading, totalCount } = useSelector(
    (state) => state.tasks || {}
  );

  /* 🔹 FORM STATE */
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [editTaskId, setEditTaskId] = useState(null);

  /* 🔹 VIEW / FILTER / PAGINATION */
  const [viewMode, setViewMode] = useState("board");
  const [statusFilter, setStatusFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  const TASKS_PER_PAGE = 5;
  const totalPages = Math.ceil(totalCount / TASKS_PER_PAGE);

  /* 🔹 FETCH TASKS */
  useEffect(() => {
    dispatch(
      fetchTasks({
        projectId: id,
        view: viewMode,
        status: viewMode === "list" ? statusFilter : "all",
        page: currentPage,
        limit: TASKS_PER_PAGE,
      })
    );
  }, [dispatch, id, viewMode, statusFilter, currentPage]);

  /* 🔹 SUBMIT TASK */
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    const data = { title, description };

    if (editTaskId) {
      dispatch(updateTask({ projectId: id, taskId: editTaskId, data }));
      setEditTaskId(null);
    } else {
      dispatch(createTask({ projectId: id, data }));
    }

    setTitle("");
    setDescription("");
  };

  const handleEdit = (task) => {
    setEditTaskId(task.id);
    setTitle(task.title);
    setDescription(task.description || "");
  };

  /* 🔹 STATUS UPDATE HANDLER (FIXED) */
  const handleStatusChange = (taskId, newStatus) => {
    dispatch(
      updateTask({
        projectId: id,
        taskId,
        data: { status: newStatus },
      })
    ).then(() => {
      if (viewMode === "list") {
        setCurrentPage(1); // 🔥 CRITICAL FIX
        dispatch(
          fetchTasks({
            projectId: id,
            view: "list",
            status: statusFilter,
            page: 1,
            limit: TASKS_PER_PAGE,
          })
        );
      }
    });
  };

  /* 🔹 BOARD VIEW RENDER */
  const renderTasksByStatus = (status) => {
    if (!Array.isArray(list)) return null;

    return list
      .filter((task) => task.status === status)
      .map((task) => (
        <div className="task-card" key={task.id}>
          <h4>{task.title}</h4>
          <p>{task.description || "No description provided"}</p>

          <select
            value={task.status}
            onChange={(e) =>
              handleStatusChange(task.id, e.target.value)
            }
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="completed">Completed</option>
          </select>

          <div className="task-actions">
            <button className="edit-btn" onClick={() => handleEdit(task)}>
              Edit
            </button>
            <button
              className="delete-btn"
              onClick={() =>
                dispatch(deleteTask({ projectId: id, taskId: task.id }))
              }
            >
              Delete
            </button>
          </div>
        </div>
      ));
  };

  return (
    <>
      <Navbar />

      <div className="task-page">
        {/* 🔹 VIEW TOGGLE */}
        <div className="view-toggle">
          <button
            className={viewMode === "board" ? "active" : ""}
            onClick={() => setViewMode("board")}
          >
            Board View
          </button>
          <button
            className={viewMode === "list" ? "active" : ""}
            onClick={() => setViewMode("list")}
          >
            List View
          </button>
        </div>

        {/* 🔹 TASK FORM */}
        <div className="task-form">
          <input
            type="text"
            placeholder="Task Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <textarea
            placeholder="Task Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
          <button onClick={handleSubmit}>
            {editTaskId ? "Update Task" : "Add Task"}
          </button>
        </div>

        {loading && <p>Loading tasks...</p>}

        {/* 🔹 BOARD VIEW */}
        {viewMode === "board" && (
          <div className="task-board">
            <div className="task-column">
              <h3>Pending</h3>
              <div className="task-list">
                {renderTasksByStatus("pending")}
              </div>
            </div>

            <div className="task-column">
              <h3>In Progress</h3>
              <div className="task-list">
                {renderTasksByStatus("in_progress")}
              </div>
            </div>

            <div className="task-column">
              <h3>Completed</h3>
              <div className="task-list">
                {renderTasksByStatus("completed")}
              </div>
            </div>
          </div>
        )}

        {/* 🔹 LIST VIEW */}
        {viewMode === "list" && (
          <div className="task-list-view">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <div className="task-table-wrapper">
              <table className="task-table">
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {list.length > 0 ? (
                    list.map((task) => (
                      <tr key={task.id}>
                        <td>{task.title}</td>
                        <td>{task.description || "-"}</td>
                        <td>
                          <select
                            value={task.status}
                            onChange={(e) =>
                              handleStatusChange(task.id, e.target.value)
                            }
                          >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="completed">Completed</option>
                          </select>
                        </td>
                        <td>
                          <button onClick={() => handleEdit(task)}>Edit</button>
                          <button
                            onClick={() =>
                              dispatch(
                                deleteTask({
                                  projectId: id,
                                  taskId: task.id,
                                })
                              )
                            }
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="4" style={{ textAlign: "center" }}>
                        No tasks found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            {/* 🔹 PAGINATION */}
            <div className="pagination">
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((p) => p - 1)}
              >
                Prev
              </button>
              <span>
                Page {currentPage} of {totalPages || 1}
              </span>
              <button
                disabled={currentPage >= totalPages}
                onClick={() => setCurrentPage((p) => p + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default ProjectDetail;



