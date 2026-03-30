import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import Navbar from "../components/Navbar";
import "./Dashboard.css";

import {
  fetchProjects,
  createProject,
  deleteProject,
  updateProject,
} from "../features/projects/projectSlice";

function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { list, loading } = useSelector((state) => state.projects);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editId, setEditId] = useState(null);

  useEffect(() => {
    dispatch(fetchProjects());
  }, [dispatch]);

  const handleSubmit = () => {
    if (!name.trim()) return;

    if (editId) {
      dispatch(updateProject({ id: editId, data: { name, description } }));
      setEditId(null);
    } else {
      dispatch(createProject({ name, description }));
    }

    setName("");
    setDescription("");
  };

  return (
    <>
      <Navbar title="My Project" />

      <div className="dashboard">
        <div className="project-form">
          <input
            type="text"
            placeholder="Project Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <textarea
            placeholder="Project Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <button onClick={handleSubmit}>
            {editId ? "Update Project" : "Create Project"}
          </button>
        </div>

        {loading && <p className="loading">Loading...</p>}

        <div className="project-list">
          {Array.isArray(list) &&
            list.map((project) => (
              <div className="project-card" key={project.id}>
                <h4
                  onClick={() =>
                    navigate(`/projects/${project.id}`, {
                      
                      state: { fromDashboard: true }, // ✅ REQUIRED
                    })
                  }
                >
                  {project.name}
                </h4>

                <p className="project-desc">
                  {project.description || "No description provided"}
                </p>

                <div className="project-actions">
                  <button
                    className="edit-btn"
                    onClick={() => {
                      setEditId(project.id);
                      setName(project.name);
                      setDescription(project.description || "");
                    }}
                  >
                    Edit
                  </button>

                  <button
                    className="delete-btn"
                    onClick={() => dispatch(deleteProject(project.id))}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </>
  );
}

export default Dashboard;



