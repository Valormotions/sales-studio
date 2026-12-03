// Usage: npm run hash-password -- "MyNewPassword"
// Prints a bcrypt hash you can paste into the admins.password_hash column in phpMyAdmin.
import bcrypt from 'bcryptjs';

const pw = process.argv[2];
if (!pw) {
  console.error('Usage: npm run hash-password -- "YourPassword"');
  process.exit(1);
}
console.log(bcrypt.hashSync(pw, 10));
