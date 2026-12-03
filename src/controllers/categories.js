import {
  getAllCategories,
  getCategoryById,
  getCategoriesByProjectId,
  updateCategoryAssignments,
  createCategory,
  updateCategory
} from "../models/categories.js";
import { getAllProjectsByCategoryId, getProjectDetails } from "../models/projects.js";
import { body, validationResult } from "express-validator";

// Define validation and sanitization rules for category forms

const categoryValidation = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Category name is required")
    .isLength({ min: 3, max: 100 })
    .withMessage("Category name must be between 3 and 100 characters")
];

const showCategoriesPage = async (req, res) => {
  const title = "Categories";
  const categories = await getAllCategories();
  res.render("categories", { title, categories });
};

const showCategoryPage = async (req, res) => {
  const title = "Category Details";
  const categoryId = req.params.id;
  const categoryDetails = await getCategoryById(categoryId);
  const projectsByCategory = await getAllProjectsByCategoryId(categoryId);

  res.render("category", { title, categoryDetails, projectsByCategory });
};

const showAssignCategoriesForm = async (req, res) => {
  const projectId = req.params.projectId;

  const projectDetails = await getProjectDetails(projectId);
  const categories = await getAllCategories();
  const assignedCategories = await getCategoriesByProjectId(projectId);

  const title = "Assign Categories to Project";

  res.render("assign-categories", { title, projectId, projectDetails, categories, assignedCategories });
};

const processAssignCategoriesForm = async (req, res) => {
  const projectId = req.params.projectId;
  const selectedCategoryIds = req.body.categoryIds || [];

  // Ensure selectedCategoryIds is an array
  const categoryIdsArray = Array.isArray(selectedCategoryIds) ? selectedCategoryIds : [selectedCategoryIds];
  await updateCategoryAssignments(projectId, categoryIdsArray);
  req.flash("success", "Categories updated successfully.");
  res.redirect(`/project/${projectId}`);
};

const showNewCategoryForm = (req, res) => {
  const title = "Create new category";

  res.render("new-category", { title });
};

const processNewCategoryForm = async (req, res) => {
  // Check for validation erros
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Loop through validation errors and flash them
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });

    // Redirect back to the new category form
    return res.redirect("/new-category");
  }

  const categoryName = req.body.name;
  await createCategory(categoryName);

  req.flash("success", "The new category has been created!");

  res.redirect(`/categories`);
};

const showEditCategoryForm = async (req, res) => {
  const categoryId = req.params.id;
  const categoryDetails = await getCategoryById(categoryId);
  const title = "Edit Category";

  res.render("edit-category", { title, categoryDetails });
};
const processEditCategoryForm = async (req, res) => {
  const categoryId = req.params.id;
  // Check for validation erros
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    // Loop through validation errors and flash them
    errors.array().forEach((error) => {
      req.flash("error", error.msg);
    });

    // Redirect back to the edit category form
    return res.redirect("/edit-category/" + categoryId);
  }

  const nameCategory = req.body.name;

  await updateCategory(categoryId, nameCategory);

  req.flash("success", "The category has been updated");

  res.redirect(`/category/${categoryId}`);
};

export {
  showCategoriesPage,
  showCategoryPage,
  showAssignCategoriesForm,
  processAssignCategoriesForm,
  showNewCategoryForm,
  processNewCategoryForm,
  showEditCategoryForm,
  processEditCategoryForm,
  categoryValidation
};
