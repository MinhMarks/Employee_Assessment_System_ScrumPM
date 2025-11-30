// Script để tạo JWT secret mạnh cho production
const crypto = require('crypto');

const secret = crypto.randomBytes(32).toString('hex');

console.log('\n🔐 JWT Secret đã được tạo:\n');
console.log(secret);
console.log('\n📋 Copy và dùng làm JWT_SECRET trong Vercel Environment Variables\n');
