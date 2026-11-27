# Coventry Clubs: run it on your computer

The site is served by an Express server in `db/mysqlconnect`. It also serves the pages in `public/`.

## What to install

- Node.js 18 or newer (`node -v`)
- MySQL 8 or newer (`mysql --version`)

## 1. Install the packages

```
cd db/mysqlconnect
npm install
```

## 2. Create the database

Run these from the repository root (the folder that contains `db/`), in this order. Each one asks for your MySQL root password.
On Windows, use Command Prompt or Git Bash: PowerShell does not accept `<`.

```
mysql -u root -p -e "DROP DATABASE IF EXISTS university_clubs_db"
mysql -u root -p < db/schema.sql
mysql -u root -p university_clubs_db < db/changes.sql
mysql -u root -p university_clubs_db < db/seed.sql
mysql -u root -p < db/app-user.sql
```

Running the same five commands again resets the database. **This deletes everything in `university_clubs_db`.**

`db/app-user.sql` creates the account `clubs_app`, which can read and change rows but cannot change tables.
If the account is new, its password is `CHANGE_ME`. Choose your own in MySQL, and never put a real password in a file that Git tracks:

```
ALTER USER 'clubs_app'@'localhost' IDENTIFIED BY 'your-own-password';
```

If `clubs_app` already existed, it keeps its old password.

## 3. Add your settings

Copy `db/mysqlconnect/.env.example` to `db/mysqlconnect/.env` and set `DB_PASSWORD`.
`.env` is ignored by Git. Never commit it.

## 4. Start the server

```
cd db/mysqlconnect
npm start
```

Open http://localhost:8000.

## Who is logged in (temporary)

There is no login yet. `TEMP_USER_ID` in `.env` says who you are: `1` is the admin, `2` is a student.
Restart the server after changing it (Ctrl+C, then `npm start`), because the server does not reload `.env` by itself.
