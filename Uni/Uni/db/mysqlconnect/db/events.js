import { pool } from './pool.js';

// think about date conversion
export async function createEvent(title, club_id, description, event_date, location, is_registration_open = false, banner = null) {
    const [result] = await pool.query(`
        INSERT INTO events (title, club_id, description, event_date, location, is_registration_open, banner)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        `, [title, club_id, description, event_date, location, is_registration_open, banner])
    return result.insertId
}

export async function getAllEvents() {
    const [result] = await pool.query(`
        SELECT * FROM events
        `)
    return result
}

export async function getEventsByClubId(club_id) {
    const [result] = await pool.query(`
        SELECT * FROM events
        WHERE club_id = ?
        `, [club_id])
    return result
}

export async function getEventById(id) {
    const [result] = await pool.query(`
        SELECT * FROM events
        WHERE id = ?
        `, [id])
    return result[0]
}

// In the future will add get event by date

// think about date conversion
export async function updateEvent(id, title, description, event_date, location, is_registration_open = false, banner = null) {
    const [result] = await pool.query(`
        UPDATE events
        SET title = ?, description = ?, event_date = ?, location = ?, is_registration_open = ?, banner = ?
        WHERE id = ?
        `, [title, description, event_date, location, is_registration_open, banner, id])
    return result.affectedRows
}

export async function deleteEvent(id) {
    const [result] = await pool.query(`
        DELETE FROM events
        WHERE id = ?
        `, [id])
    return result.affectedRows
}
