import { pool } from './pool.js';

export async function createAnnouncement(club_id, author_id, title, content) {
    const [result] = await pool.query(`
        INSERT INTO announcements (club_id, author_id, title, content)
        VALUES (?, ?, ?, ?)
        `, [club_id, author_id, title, content])
    return result.insertId
}

export async function getAllAnnouncements() {
    const [result] = await pool.query(`
        SELECT * FROM announcements
        `)
    return result
}

export async function getAnnouncementById(id) {
    const [result] = await pool.query(`
        SELECT * FROM announcements
        WHERE id = ?
        `, [id]) 
    return result[0]
}

export async function getAnnouncementByClubId(club_id) {
    const [result] = await pool.query(`
        SELECT * FROM announcements
        WHERE club_id = ?
        `, [club_id])
    return result
}

export async function updateAnnouncement(id, club_id, title, content) {
    const [result] = await pool.query(`
        UPDATE announcements
        SET club_id = ?, title = ?, content = ?
        WHERE id = ?
        `, [club_id, title, content, id])
    return result.affectedRows
}

export async function deleteAnnouncement(id) {
    const [result] = await pool.query(`
        DELETE FROM announcements
        WHERE id = ?
        `, [id])
    return result.affectedRows
}
