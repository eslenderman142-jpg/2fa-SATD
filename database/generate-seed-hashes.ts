import bcrypt from 'bcryptjs';

const DEMO_USERS = [
  { username: 'admin', password: 'Admin123!' },
  { username: 'analista', password: 'Analista123!' },
  { username: 'comandante', password: 'Comandante123!' },
];

async function main() {
  for (const user of DEMO_USERS) {
    const hash = await bcrypt.hash(user.password, 10);
    console.log(`${user.username}: ${hash}`);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
