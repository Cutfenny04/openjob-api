import { Pool } from 'pg';
import { nanoid } from 'nanoid';

class UserRepositories {
  constructor() {
    this.pool = new Pool();
  }

  async addUser({ name, email, password, role }) {
    const id = `user-${nanoid(16)}`;
    const createdAt = new Date().toISOString();

    const query = {
      text: 'INSERT INTO users(id, name, email, password, role, created_at, updated_at) VALUES($1, $2, $3, $4, $5, $6, $6) RETURNING id',
      values: [id, name, email, password, role, createdAt],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async getUserByEmail(email) {
    const query = {
      text: 'SELECT id, email, password FROM users WHERE email = $1',
      values: [email],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }

  async getUserById(id) {
    // password sengaja tidak diambil
    const query = {
      text: 'SELECT id, name, email, role, created_at, updated_at FROM users WHERE id = $1',
      values: [id],
    };

    const result = await this.pool.query(query);
    return result.rows[0];
  }
}

export default new UserRepositories();
