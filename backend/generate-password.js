const bcrypt = require('bcrypt');

const password = process.argv[2] || 'admin123';

async function generate() {
  const hash = await bcrypt.hash(password, 10);
  console.log(`\nPassword: ${password}`);
  console.log(`Bcrypt Hash: ${hash}\n`);
  console.log('Copy the hash above and paste it into the "Password (Bcrypt)" column of your Google Sheet.');
}

generate();
