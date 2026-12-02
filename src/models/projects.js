import db from "./db.js";
import { query } from "express-validator";

const getUpcomingProjects = async (number_of_projects) => {
  const query = `
    SELECT
      project.project_id,
      project.title,
      project.description,
      project.date,
      project.location,
      project.organization_id,
      organization.name AS organization_name
    FROM project
    INNER JOIN organization
      ON project.organization_id = organization.organization_id
    WHERE project.date >= CURRENT_DATE
    ORDER BY project.date ASC
    LIMIT $1;
  `;

  const result = await db.query(query, [number_of_projects]);

  return result.rows;
};

const getProjectsByOrganizationId = async (organizationId) => {
  const query = `
  SELECT 
    project_id,
    organization_id,
    title,
    description,
    location,
    date
  FROM project
  WHERE organization_id = $1
  ORDER BY date;
  `;

  const queryParams = [organizationId];
  const result = await db.query(query, queryParams);

  return result.rows;
};

const getProjectDetails = async (projectId) => {
  const query = `
  SELECT
    project.project_id,
    project.title,
    project.description,
    project.date,
    project.location,
    project.organization_id,
    organization.name AS organization_name
  FROM project
  INNER JOIN organization
    ON project.organization_id = organization.organization_id
  WHERE project.project_id = $1;
  `;

  const queryParams = [projectId];
  const result = await db.query(query, queryParams);
  return result.rows[0];
};

const getAllProjectsByCategoryId = async (categoryId) => {
  const query = `
    SELECT
      project.project_id,
      project.title,
      project.description,
      project.date,
      project.location,
      project.organization_id
    FROM project
    INNER JOIN project_category
      ON project.project_id = project_category.project_id
    WHERE project_category.category_id = $1;
  `;

  const result = await db.query(query, [categoryId]);
  return result.rows;
};

const createProject = async (organizationId, title, description, location, date) => {
  const query = `
      INSERT INTO project (title, description, location, date, organization_id)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING project_id;
    `;

  const queryParams = [title, description, location, date, organizationId];

  const result = await db.query(query, queryParams);

  if (result.rows.length === 0) {
    throw new Error("Failed to create project");
  }

  if (process.env.ENABLE_SQL_LOGGING === "true") {
    console.log("Created new project with ID:", result.rows[0].project_id);
  }

  return result.rows[0].project_id;
};

const updateProject = async (projectId, organizationId, title, description, location, date) => {
  const query = `
  UPDATE project
  SET
    organization_id = $2,
    title = $3,
    description = $4,
    location = $5,
    date = $6
  WHERE project_id = $1
  RETURNING project_id;
`;

  const queryParams = [projectId, organizationId, title, description, location, date];

  const result = await db.query(query, queryParams);

  if (result.rows.length === 0) {
    throw new Error("Error project update");
  }

  return result.rows[0].project_id;
};

export {
  getProjectsByOrganizationId,
  getProjectDetails,
  getUpcomingProjects,
  getAllProjectsByCategoryId,
  createProject,
  updateProject
};
