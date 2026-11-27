import { pool } from './pool.js';

export async function createClubJoinRequest(club_id, user_id) {
    const [result] = await pool.query(`
        INSERT INTO club_join_requests (club_id, user_id)
        VALUES (?, ?)
        `, [club_id, user_id])
    return result.insertId
}

export async function getClubJoinRequestByClub(club_id) {
    const [result] = await pool.query(`
        SELECT * FROM club_join_requests
        WHERE club_id = ?
        `, [club_id])
    return result
}

export async function getClubJoinRequestByUser(user_id) {
    const [result] = await pool.query(`
        SELECT * FROM club_join_requests
        WHERE user_id = ?
        `, [user_id])
    return result
}

export async function getClubJoinRequestByID(id) {
    const [result] = await pool.query(`
        SELECT * FROM club_join_requests
        WHERE id = ?
        `, [id])
    return result[0]
}

export async function updateClubJoinRequest(id, status) {
    const [result] = await pool.query(`
        UPDATE club_join_requests
        SET status = ?
        WHERE id = ?
        `, [status, id])
    return result.affectedRows
}

export async function deleteRejectedClubJoinRequests(club_id) {
    const [result] = await pool.query(`
        DELETE FROM club_join_requests
        WHERE status = 'rejected' AND club_id = ?
        `, [club_id])
    return result.affectedRows
}

