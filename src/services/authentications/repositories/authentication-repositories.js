import { Pool } from 'pg';

class AuthenticationRepositories {
  constructor() {
    this.pool = new Pool();
  }

  async addRefreshToken(token, userId) {
    const query = {
      text: 'INSERT INTO authentications(token, user_id) VALUES($1, $2)',
      values: [token, userId],
    };

    await this.pool.query(query);
  }

  async isRefreshTokenExist(token) {
    const query = {
      text: 'SELECT token FROM authentications WHERE token = $1',
      values: [token],
    };

    const result = await this.pool.query(query);
    return result.rowCount > 0;
  }

  async deleteRefreshToken(token) {
    const query = {
      text: 'DELETE FROM authentications WHERE token = $1',
      values: [token],
    };

    await this.pool.query(query);
  }
}

export default new AuthenticationRepositories();
