import { createHash } from 'node:crypto'

// Keep in step with PASSWORD_SALT in src/lib/access.ts.
const PASSWORD_SALT = 'karirhub-portal-panduan:'

const password = process.argv[2]

if (!password?.trim()) {
  console.error('Pakai: npm run hash-password -- "kata sandi baru"')
  process.exit(1)
}

const hash = createHash('sha256')
  .update(PASSWORD_SALT + password.trim())
  .digest('hex')

console.log(hash)
console.log(
  'Salin nilai di atas ke PORTAL_PASSWORD_SHA256 di src/lib/access.ts, lalu build ulang.',
)
