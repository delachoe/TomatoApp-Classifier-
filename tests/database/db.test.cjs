const db = require('../../server/db');

describe('Database Tests', () => {
  let userId;

  afterAll(async () => {
    // Cleanup any lingering test data
    if (userId) {
      await db.query('DELETE FROM users WHERE email = $1', ['db_test@example.com']);
    }
    await db.pool.end();
  });

  describe('CRUD Operations', () => {
    test('DB-1: CREATE User', async () => {
      const res = await db.query(
        'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
        ['DB Test', 'db_test@example.com', 'hashed_pw']
      );
      expect(res.rows.length).toBe(1);
      userId = res.rows[0].id;
    });

    test('DB-2: READ User', async () => {
      const res = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
      expect(res.rows[0].name).toBe('DB Test');
      expect(res.rows[0].email).toBe('db_test@example.com');
    });

    test('DB-3: UPDATE User', async () => {
      await db.query('UPDATE users SET name = $1 WHERE id = $2', ['Updated Name', userId]);
      const res = await db.query('SELECT name FROM users WHERE id = $1', [userId]);
      expect(res.rows[0].name).toBe('Updated Name');
    });

    test('DB-4: DELETE User', async () => {
      await db.query('DELETE FROM users WHERE id = $1', [userId]);
      const res = await db.query('SELECT * FROM users WHERE id = $1', [userId]);
      expect(res.rows.length).toBe(0);
      userId = null;
    });
  });

  describe('Data Integrity', () => {
    test('DB-5: NOT NULL constraint', async () => {
      try {
        await db.query('INSERT INTO users (email) VALUES ($1)', ['null_test@example.com']);
        fail('Should have thrown NOT NULL error');
      } catch (e) {
        expect(e.message).toContain('null value in column "name"');
      }
    });

    test('DB-6: UNIQUE constraint', async () => {
      await db.query('INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)', ['User1', 'dup@example.com', 'pw']);
      try {
        await db.query('INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3)', ['User2', 'dup@example.com', 'pw']);
        fail('Should have thrown UNIQUE error');
      } catch (e) {
        expect(e.message).toContain('unique constraint');
      } finally {
        await db.query('DELETE FROM users WHERE email = $1', ['dup@example.com']);
      }
    });
  });
});
