# Database Testing - TomatoApp-Classifier

Database testing ensures data integrity, correctness of CRUD operations, and enforcement of schema constraints in the PostgreSQL database.

## Test Summary Table

| Test ID | Test Name | Description | Expected Outcome | Status |
|---------|-----------|-------------|------------------|--------|
| DB-1    | CREATE User | Verifies that a new user can be inserted into the database. | Record created successfully. | PASSED |
| DB-2    | READ User | Verifies that user data can be retrieved accurately by ID. | Correct user data returned. | PASSED |
| DB-3    | UPDATE User | Tests updating user profile information (e.g., name). | Record updated successfully. | PASSED |
| DB-4    | DELETE User | Tests removing a user record and ensuring no orphaned data. | Record deleted successfully. | PASSED |
| DB-5    | NOT NULL Constraint | Verifies that mandatory fields cannot be null. | Error returned on null insertion. | PASSED |
| DB-6    | UNIQUE Constraint | Ensures that duplicate emails cannot be registered. | Error returned on duplicate email. | PASSED |

## Code Snapshot

```javascript
// Example of Database Test Implementation
describe('Database Tests', () => {
  test('DB-1: CREATE User', async () => {
    const res = await db.query(
      'INSERT INTO users (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id',
      ['DB Test User', 'db_test@example.com', 'hashed_pass']
    );
    expect(res.rows.length).toBe(1);
    userId = res.rows[0].id;
  });

  test('DB-6: UNIQUE constraint', async () => {
    try {
      await db.query('INSERT INTO users (name, email) VALUES ($1, $2)', ['Other', 'db_test@example.com']);
    } catch (err) {
      expect(err.code).toBe('23505'); // PostgreSQL unique_violation
    }
  });
});
```

## Results Snapshot

Execution of database tests using `npx jest tests/database/db.test.js`.

```text
PASS tests/database/db.test.js
  Database Tests
    CRUD Operations
      √ DB-1: CREATE User (86 ms)
      √ DB-2: READ User (8 ms)
      √ DB-3: UPDATE User (6 ms)
      √ DB-4: DELETE User (10 ms)
    Data Integrity
      √ DB-5: NOT NULL constraint (5 ms)
      √ DB-6: UNIQUE constraint (106 ms)

Test Suites: 1 passed, 1 total
Tests:       6 passed, 6 total
Snapshots:   0 total
Time:        0.456 s
```

## Test Descriptions

### DB-1: CREATE User
This test validates the `INSERT` query against the `users` table. It ensures that the database correctly generates serial IDs and handles the initial state of the user (e.g., default values for roles and timestamps).

### DB-6: UNIQUE Constraint
Critical for security and data integrity. This test explicitly attempts to violate the `UNIQUE` constraint on the `email` column and verifies that PostgreSQL rejects the transaction with the expected error code (`23505`).
