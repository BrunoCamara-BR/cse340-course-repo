import { getCategoriesByProjectId } from "../models/categories.js";
import { getUpcomingProjects, getProjectDetails, createProject, updateProject } from "../models/projects.js";
import { getAllOrganizations } from "../models/organizations.js";
import { body, validationResult } from "express-validator";
import { getUserProject } from "../models/users.js";

const projectValidation = [
  body("title")
    .trim()
    .notEmpty()
    .withMessage("Title is required")
    .isLength({ min: 3, max: 150 })
    .withMessage("Title must be between 3 and 150 characters"),

  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required")
    .isLength({ max: 500 })
    .withMessage("Description cannot exceed 500 characters"),

  body("location")
    .trim()
    .notEmpty()
    .withMessage("Location is required")
    .isLength({ max: 255 })
    .withMessage("Location cannot exceed 255 characters"),

  body("date")
    .notEmpty()
    .withMessage("Date is required")
    .isISO8601()
    .withMessage("Date must be a valid date format"),

  body("organizationId")
    .notEmpty()
    .withMessage("Organization is required")
    .isInt()
    .withMessage("Organization must be a valid integer")
];

const NUMBER_OF_UPCOMING_PROJECTS = 5;

const showProjectsPage = async (req, res) => {
  const title = "Upcoming Service Projects";
  const projects = await getUpcomingProjects(NUMBER_OF_UPCOMING_PROJECTS);
  res.render("projects", { title, projects });
};

const showProjectDetailsPage = async (req, res) => {
  const projectId = req.params.id;
  const projectDetails = await getProjectDetails(projectId);
  const categoryByProject = await getCategoriesByProjectId(projectId);
  const title = "Project Details";

  let isVolunteer = false;

  if (req.session && req.session.user) {
    const userProjects = await getUserProject(req.session.user.email);

    isVolunteer = userProjects.some((project) => project.project_id === Number(projectId));
  }

  res.render("project", { title, projectDetails, categoryByProject, isVolunteer });
};

const showNewProjectForm = async (req, res) => {
  const organizations = await getAllOrganizations();
  const title = "Add New Service Project";

  res.render("new-project", { title, organizations });
};

const processNewProjectForm = async (req, res) => {
  // Check for validation erros
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Loop through validation errors and flash them
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });

    // Redirect back to the new project form
    return res.redirect("/new-project");
  }

  // Extract from data from req.body
  const { title, description, location, date, organizationId } = req.body;

  try {
    // Create the new project in the database
    const newProjectId = await createProject(organizationId, title, description, location, date);

    req.flash("success", "New service project created successfully!");
    res.redirect(`/project/${newProjectId}`);
  } catch (error) {
    console.error("Error creating new project", error);
    req.flash("error", "There was an error creating the service project.");
    res.redirect("/new-project");
  }
};

const showEditProjectForm = async (req, res) => {
  const projectId = req.params.id;
  const projectDetails = await getProjectDetails(projectId);
  const allOrganizations = await getAllOrganizations();
  const title = "Edit Project";

  res.render("edit-project", { title, projectId, projectDetails, allOrganizations });
};

const processEditProjectForm = async (req, res) => {
  const projectId = req.params.id;
  // Check for validation erros
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Loop through validation errors and flash them
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });

    // Redirect back to the edit project form
    return res.redirect("/edit-project/" + projectId);
  }

  const { organizationId, title, description, location, date } = req.body;

  const update = await updateProject(projectId, organizationId, title, description, location, date);

  req.flash("success", "The project has been updated");

  res.redirect(`/project/${update}`);
};

export {
  showProjectsPage,
  showProjectDetailsPage,
  showNewProjectForm,
  processNewProjectForm,
  projectValidation,
  showEditProjectForm,
  processEditProjectForm
};
