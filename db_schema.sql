-- This makes sure that foreign_key constraints are observed and that errors will be thrown for violations
PRAGMA foreign_keys=ON;

BEGIN TRANSACTION;

-- Create your tables with SQL commands here (watch out for slight syntactical differences with SQLite vs MySQL)

CREATE TABLE IF NOT EXISTS users (
    user_id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_name TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS email_accounts (
    email_account_id INTEGER PRIMARY KEY AUTOINCREMENT,
    email_address TEXT NOT NULL,
    user_id  INT, -- the user that the email account belongs to
    FOREIGN KEY (user_id) REFERENCES users(user_id)
);

-- Create the site_settings table
CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    site_name TEXT NOT NULL,
    site_description TEXT NOT NULL
);

-- Create the edit event table
-- CREATE TABLE events (
--     id INTEGER PRIMARY KEY AUTOINCREMENT,
--     event_name TEXT NOT NULL,
--     event_description TEXT NOT NULL,
--     event_date TEXT,
--     is_published BOOLEAN DEFAULT 0
-- );

-- CREATE TABLE IF NOT EXISTS events (
--     id INTEGER PRIMARY KEY AUTOINCREMENT,
--     name TEXT NOT NULL,
--     description TEXT NOT NULL,
--     image_url TEXT NOT NULL,
--     event_date TEXT,
--     is_published BOOLEAN DEFAULT 0
-- );


-- CREATE TABLE IF NOT EXISTS events (
--     id INTEGER PRIMARY KEY AUTOINCREMENT,
--     name TEXT NOT NULL,
--     description TEXT NOT NULL,
--     event_date TEXT,
--     tickets_available INTEGER NOT NULL,
--     ticket_price DECIMAL(10, 2) NOT NULL,
--     is_published BOOLEAN DEFAULT 0
-- );

CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    event_date TEXT,
    tickets_available INTEGER NOT NULL,
    ticket_price DECIMAL(10, 2) NOT NULL,
    is_published BOOLEAN DEFAULT 0,
    publish_date DATETIME NOT NULL
);

-- Create a table for managers
CREATE TABLE IF NOT EXISTS managers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,  -- Unique ID for each organiser
    name TEXT NOT NULL,                   -- Name of the organiser
    password TEXT NOT NULL                -- Password of the organiser
);

-- -- Insert default site settings (optional)
-- INSERT INTO site_settings (site_name, site_description) 
-- VALUES ('My Default Site', 'This is the default site description.');

-- INSERT OR IGNORE INTO site_settings (site_name, site_description) 
-- VALUES ('Hello', 'Its me');

COMMIT;