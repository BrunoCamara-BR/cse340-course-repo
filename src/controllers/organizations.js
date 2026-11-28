import { getAllOrganizations, getOrganizationDetails, createOrganization } from "../models/organizations.js";
import { getProjectsByOrganizationId } from "../models/projects.js";

const showOrganizationsPage = async (req, res) => {
  const organizations = await getAllOrganizations();

  const title = "Our partner Organizations";
  res.render("organizations", { title, organizations });
};

const showOrganizationDetailsPage = async (req, res) => {
  const organizationId = req.params.id;
  const organizationDetails = await getOrganizationDetails(organizationId);
  const projects = await getProjectsByOrganizationId(organizationId);
  const title = `Organization Details`;

  res.render("organization", { title, organizationDetails, projects });
};

const showNewOrganizationFrom = async (req, res) => {
  const title = "Add new Organization";
  res.render("new-organization", { title });
};

const processNewOrganizationForm = async (req, res) => {
  const { name, description, contactEmail } = req.body;
  const logoFileName = "placeholder-logo.png";

  const organizationId = await createOrganization(name, description, contactEmail, logoFileName);
  req.flash("success", "Organization added successfully");

  res.redirect(`/organization/${organizationId}`);
};

export {
  showOrganizationsPage,
  showOrganizationDetailsPage,
  showNewOrganizationFrom,
  processNewOrganizationForm
};
