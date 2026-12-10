import express from "express";

import { showHomePage } from "./controllers/index.js";
import {
  showOrganizationsPage,
  processNewOrganizationForm,
  organizationValidation,
  editOrganizationValidation,
  showOrganizationDetailsPage,
  showNewOrganizationForm,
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
  processAssignCategoriesForm,
  showNewCategoryForm,
  processNewCategoryForm,
  showEditCategoryForm,
  processEditCategoryForm,
  categoryValidation
} from "./controllers/categories.js";
import { testErroPage } from "./controllers/erros.js";
import {
  showUserRegistrationForm,
  processUserRegistrationForm,
  showLoginForm,
  processLoginForm,
  processLogout,
  requireLogin,
  showDashboard,
  requireRole,
  usersPage,
  processVolunteer
} from "./controllers/users.js";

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
router.get("/new-organization", requireRole("admin"), showNewOrganizationForm);

// Route to handle new organization form submission
// Add validation
router.post("/new-organization", requireRole("admin"), organizationValidation, processNewOrganizationForm);

// Route to edit Organization
router.get("/edit-organization/:id", requireRole("admin"), showEditOrganizationForm);

// Route to edit Organization from form submission
router.post(
  "/edit-organization/:id",
  requireRole("admin"),
  editOrganizationValidation,
  processEditOrganizationForm
);

// Route for new project page
router.get("/new-project", requireRole("admin"), showNewProjectForm);

// Route to handle new project form submission
router.post("/new-project", requireRole("admin"), projectValidation, processNewProjectForm);

// Route to assign categories page
router.get("/assign-categories/:projectId", requireRole("admin"), showAssignCategoriesForm);

// Route to assign categories
router.post("/assign-categories/:projectId", requireRole("admin"), processAssignCategoriesForm);

// Router to edit Project Page
router.get("/edit-project/:id", requireRole("admin"), showEditProjectForm);

// Router to edit Project Process
router.post("/edit-project/:id", requireRole("admin"), projectValidation, processEditProjectForm);

// Router to create new Category pages
router.get("/new-category", requireRole("admin"), showNewCategoryForm);

// Router to create create process
router.post("/new-category", requireRole("admin"), categoryValidation, processNewCategoryForm);

// Router to edit category page
router.get("/edit-category/:id", requireRole("admin"), showEditCategoryForm);

// Router to edit category process
router.post("/edit-category/:id", requireRole("admin"), categoryValidation, processEditCategoryForm);

// User registration routes
router.get("/register", showUserRegistrationForm);
router.post("/register", processUserRegistrationForm);

// Router to login
router.get("/login", showLoginForm);

// Router to login process
router.post("/login", processLoginForm);

// Router to logout
router.get("/logout", processLogout);

// Protect dashboard
router.get("/dashboard", requireLogin, showDashboard);

// Router to user Management page
router.get("/users", requireRole("admin"), usersPage);

// Route to join or leave a service project
router.post("/volunteer/:id", requireLogin, processVolunteer);

export default router;
