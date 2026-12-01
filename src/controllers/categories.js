import {
  getAllCategories,
  getCategoryById,
  getCategoriesByProjectId,
  updateCategoryAssignments
} from "../models/categories.js";
import { getAllProjectsByCategoryId,getProjectDetails } from "../models/projects.js";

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

export { showCategoriesPage, showCategoryPage, showAssignCategoriesForm, processAssignCategoriesForm };
