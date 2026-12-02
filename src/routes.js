import express from "express";

import { showHomePage } from "./controllers/index.js";
import {
  showOrganizationsPage,
  processNewOrganizationForm,
  organizationValidation,
  showOrganizationDetailsPage,
  showNewOrganizationFrom,
  showEditOrganizationForm,
  processEditOrganizationForm
} from "./controllers/organizations.js";
import {
  showProjectsPage,
  showProjectDetailsPage,
  showNewProjectForm,
  processNewProjectForm,
  projectValidation,
  showEditProjectForm,
  processEditProjectForm
} from "./controllers/projects.js";
import {
  showCategoriesPage,
  showCategoryPage,
  showAssignCategoriesForm,
  processAssignCategoriesForm
} from "./controllers/categories.js";
import { testErroPage } from "./controllers/erros.js";
import { assignCategoryToProject } from "./models/categories.js";

const router = express.Router();

router.get("/", showHomePage);
router.get("/organizations", showOrganizationsPage);
router.get("/projects", showProjectsPage);
router.get("/categories", showCategoriesPage);

// Errors handling routers
router.get("/test-error", testErroPage);

// Route for organization details page
router.get("/organization/:id", showOrganizationDetailsPage);

// Router for project details page
router.get("/project/:id", showProjectDetailsPage);

// Router for category details page
router.get("/category/:id", showCategoryPage);

// Router for new organization page
router.get("/new-organization", showNewOrganizationFrom);

// Route to handle new organization form submission
// Add validation
router.post("/new-organization", organizationValidation, processNewOrganizationForm);

// Route to edit Organization
router.get("/edit-organization/:id", showEditOrganizationForm);

// Route to edit Organization from form submission
router.post("/edit-organization/:id", organizationValidation, processEditOrganizationForm);

// Route for new project page
router.get("/new-project", showNewProjectForm);

// Route to handle new project form submission
router.post("/new-project", projectValidation, processNewProjectForm);

// Route to assign categories page
router.get("/assign-categories/:projectId", showAssignCategoriesForm);

// Route to assign categories
router.post("/assign-categories/:projectId", processAssignCategoriesForm);

// Router to edit Project Page
router.get("/edit-project/:id", showEditProjectForm);

// Router to edit Project Process
router.post("/edit-project/:id", processEditProjectForm);

export default router;
