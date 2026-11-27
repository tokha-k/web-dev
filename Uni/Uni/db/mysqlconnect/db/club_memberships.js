import { pool } from './pool.js';

export async function createMembership(club_id, user_id, role = 'member') {
    const [result] = await pool.query(`
        INSERT INTO club_memberships (club_id, user_id, role)
        VALUES (?, ?, ?)
        `, [club_id, user_id, role])
    return result.insertId
}

/** Attach a club ID to its creator as leader (safe if membership row already exists). */
export async function assignClubLeader(club_id, user_id) {
    const [result] = await pool.query(`
        INSERT INTO club_memberships (club_id, user_id, role)
        VALUES (?, ?, 'leader')
        ON DUPLICATE KEY UPDATE role = 'leader'
        `, [club_id, user_id])
    return result.affectedRows
}

export async function getMembershipsByClubId(club_id) {
    const [result] = await pool.query(`
        SELECT * FROM club_memberships
        WHERE club_id = ?
        `, [club_id])
    return result
}

export async function getMembershipsByUserId(user_id) {
    const [result] = await pool.query(`
        SELECT * FROM club_memberships
        WHERE user_id = ?
        `, [user_id])
    return result
}

export async function updateMembershipRole(club_id, user_id, role) {
    const [result] = await pool.query(`
        UPDATE club_memberships
        SET role = ?
        WHERE club_id = ? AND user_id = ?
        `, [role, club_id, user_id])
    return result.affectedRows
}

export async function deleteMembership(club_id, user_id) {
    const [result] = await pool.query(`
        DELETE club_memberships
        WHERE club_id = ? AND user_id = ?
        `, [club_id, user_id])
    return result.affectedRows
}

