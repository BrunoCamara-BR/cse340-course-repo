import db from "./db.js";
import bcrypt from "bcrypt";

const createUser = async (name, email, passwordHash) => {
  const default_role = "user";

  const query = `
    INSERT INTO users (name, email, password_hash, role_id)
    VALUES ($1,$2, $3, (SELECT role_id FROM roles WHERE role_name = $4))
    RETURNING user_id
  `;

  const queryParams = [name, email, passwordHash, default_role];

  const result = await db.query(query, queryParams);

  if (result.rows.length === 0) {
    throw new Error("Failed to create user");
  }

  if (process.env.ENABLE_SQL_LOGGING === "true") {
    console.log("Created new user with ID:", result.rows[0].user_id);
  }

  return result.rows[0].user_id;
};

const findUserByEmail = async (email) => {
  const query = `
    SELECT u.user_id, u.name, u.email, u.password_hash, r.role_name
    FROM users u
    JOIN roles r ON u.role_id = r.role_id
    WHERE u.email = $1
`;

  const queryParams = [email];

  const result = await db.query(query, queryParams);

  if (result.rows.length === 0) {
    return null; // User not found;
  }

  return result.rows[0];
};

const verifyPassword = async (password, passwordHash) => {
  return bcrypt.compare(password, passwordHash);
};

const authenticateUser = async (email, password) => {
  const user = await findUserByEmail(email);
  if (!user) {
    return null;
  }

  const checkPassword = await verifyPassword(password, user.password_hash);

  if (!checkPassword) {
    return null;
  }

  delete user.password_hash;
  return user;
};

const getAllUsers = async () => {
  const query = `
    SELECT u.name, u.email, r.role_name
    FROM users u
    JOIN roles r ON u.role_id = r.role_id
  `;
  const result = await db.query(query, []);

  return result.rows;
};

const addUserToProject = async (email, projectId) => {
  const user = await findUserByEmail(email);

  if (!user) {
    return [];
  }

  const query = `
    INSERT INTO project_volunteer (user_id, project_id)
    VALUES ($1, $2)
    ON CONFLICT (project_id, user_id) DO NOTHING
    RETURNING *;
  `;

  const queryParams = [user.user_id, projectId];
  const result = await db.query(query, queryParams);

  return result.rows;
};

const removeUserFromProject = async (email, projectId) => {
  const user = await findUserByEmail(email);

  if (!user) {
    return [];
  }

  const query = `
    DELETE FROM project_volunteer
    WHERE user_id = $1 AND project_id = $2
    RETURNING *;
  `;

  const queryParams = [user.user_id, projectId];
  const result = await db.query(query, queryParams);

  return result.rows;
};

const getUserProject = async (email) => {
  const user = await findUserByEmail(email);

  if (!user) {
    return [];
  }

  const query = `
    SELECT p.*
    FROM project p
    JOIN project_volunteer pv ON p.project_id = pv.project_id
    WHERE pv.user_id = $1
  `;

  const queryParams = [user.user_id];
  const result = await db.query(query, queryParams);

  return result.rows;
};

export { createUser, authenticateUser, getAllUsers, addUserToProject, removeUserFromProject, getUserProject };
