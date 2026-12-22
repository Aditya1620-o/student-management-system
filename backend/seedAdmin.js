const bcrypt = require('bcryptjs');
const Admin = require('./models/Admin');

// Creates the admin account from ADMIN_EMAIL / ADMIN_PASSWORD if it does not exist yet.
module.exports = async function seedAdmin() {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.warn('ADMIN_EMAIL / ADMIN_PASSWORD not set; skipping admin seeding');
    return;
  }
  if (await Admin.exists({ email: ADMIN_EMAIL })) return;
  const password = await bcrypt.hash(ADMIN_PASSWORD, 10);
  await Admin.create({ email: ADMIN_EMAIL, password });
  console.log(`Admin account created for ${ADMIN_EMAIL}`);
};
