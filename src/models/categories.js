import db from "./db.js";

const getAllCategories = async () => {
  const query = `
        SELECT category_id, name
        FROM category;
    `;
  const result = await db.query(query);

  return result.rows;
};

const getCategoryById = async (categoryId) => {
  const query = `
    SELECT 
    category_id,
    name
    FROM category
    WHERE category_id = $1;
  `;

  const result = await db.query(query, [categoryId]);
  return result.rows[0];
};

const getCategoriesByProjectId = async (projectId) => {
  const query = `
    SELECT
      category.category_id,
      category.name
    FROM category
    INNER JOIN project_category
      ON category.category_id = project_category.category_id
    WHERE project_category.project_id = $1;
  `;

  const result = await db.query(query, [projectId]);
  return result.rows;
};

const assignCategoryToProject = async (projectId, categoryId) => {
  const query = `
        INSERT INTO project_category (category_id, project_id)
        VALUES ($1, $2);
    `;

  const queryParams = [categoryId, projectId];
  await db.query(query, queryParams);
};

const updateCategoryAssignments = async (projectId, categoryIds) => {
  const deleteQuery = `
    DELETE FROM project_category
    WHERE  project_id = $1;
  `;

  const queryParams = [projectId];
  await db.query(deleteQuery, queryParams);

  for (const categoryId of categoryIds) {
    await assignCategoryToProject(projectId, categoryId);
  }
};

const createCategory = async (name) => {
  const query = `
  INSERT INTO category (name)
  VALUES ($1)
  RETURNING category_id;
`;

  const result = await db.query(query, [name]);

  return result.rows[0].category_id;
};

const updateCategory = async (categoryId, name) => {
  const query = `
  UPDATE category
  SET name = $2
  WHERE category_id = $1
  RETURNING category_id;
`;

  const queryParams = [categoryId, name];
  const result = await db.query(query, queryParams);

  return result.rows[0].category_id;
};

export {
  getAllCategories,
  getCategoryById,
  getCategoriesByProjectId,
  assignCategoryToProject,
  updateCategoryAssignments,
  createCategory,
  updateCategory
};
