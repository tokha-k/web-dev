## How to run

**You need:** Node.js and MySQL 8 (the MySQL server must be running).

1. Open a terminal in `db/mysqlconnect` and install the packages:

   ```
   npm install
   ```

2. Create your settings file:

   ```
   rename .env.example to .env
   ```

   Open `.env` and set `DB_USERNAME=root` and `DB_PASSWORD` to your own MySQL password. Change `SESSION_SECRET` to any random text. (IT DOESNT MATTER WHICH)

3. Create the database and load the sample data. It asks for your MySQL admin user (`root`) and password:

   ```
   npm run setup
   ```

4. Start the server:

   ```
   npm start
   ```

5. Open http://localhost:8000/pages/clubs.html

**Notes**
- `npm run setup` does nothing if the database already exists. To wipe it and start over, run `npm run setup -- --force`.
- If you get "Access denied", the password in `.env` doesn't match your MySQL password.
- Restart the server after editing `.env`.