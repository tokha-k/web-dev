import { pool } from './pool.js';

export async function createClub(name, category_id, description, banner, activities) {
    const [result] = await pool.query(`
        INSERT INTO clubs (name, category_id, description, banner, activities)
        VALUES (?, ?, ?, ?, ?)
        `, [name, category_id, description, banner, activities])
    return result.insertId
}

export async function getAllClubs() {
    const [result] = await pool.query(`
        SELECT clubs.*, categories.name AS category_name
        FROM clubs
        LEFT JOIN categories ON categories.id = clubs.category_id
        `)
    return result
}

export async function getClubById(id) {
    const [result] = await pool.query(`
        SELECT * FROM clubs
        WHERE id = ?
        `, [id])
    return result[0]
}

export async function getClubByCategoryId(category_id) {
    const [result] = await pool.query(`
        SELECT * FROM clubs
        WHERE category_id = ?
        `, [category_id])
    return result
}

export async function updateClubInfo(id, name, category_id, description, banner, activities) {
    const [result] = await pool.query(`
        UPDATE clubs
        SET name = ?, category_id = ?, description = ?, banner = ?, activities = ?
        WHERE id = ?
        `, [name, category_id, description, banner, activities, id])
    return result.affectedRows
}

export async function deleteClub(id) {
    const [result] = await pool.query(`
        DELETE FROM clubs
        WHERE id = ?
        `, [id])
    return result.affectedRows
}

