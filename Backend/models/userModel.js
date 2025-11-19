// Simples armazenamento em memória
let nextId = 1;
const users = [];

/**
 * @param {{ username: string, email: string, passwordHash: string, role?: 'user'|'admin' }} param0
 * @returns {{ id:number, username:string, email:string, passwordHash:string, role:'user'|'admin' }}
 */
function addUser({ username, email, passwordHash, role = 'user' }) {
  const user = { id: nextId++, username, email, passwordHash, role };
  users.push(user);
  return user;
}

/**
 * @param {string} username
 * @returns {object|undefined}
 */
function findByUsername(username) {
  return users.find(u => u.username.toLowerCase() === String(username).toLowerCase());
}

/**
 * @returns {{ id:number, username:string, email:string, role:'user'|'admin' }[]}
 */
function listUsers() {
  return users.map(({ id, username, email, role }) => ({ id, username, email, role }));
}

module.exports = { addUser, findByUsername, listUsers };