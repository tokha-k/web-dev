import { pool } from './pool.js';

export async function createCategory(name, description) {
    const [result] = await pool.query(`
        INSERT INTO categories (name, description)
        VALUES (?, ?)
        `, [name, description])
    return result.insertId
}

export async function getAllCategories() {
    const [result] = await pool.query(`
        SELECT * FROM categories
        ORDER BY id
        `)
    return result
}

export async function getCategoryById(id) {
    const [result] = await pool.query(`
        SELECT * FROM categories
        WHERE id = ?
        `, [id])
    return result[0]
}

export async function updateCategory(id, name, description) {
    const [result] = await pool.query(`
        UPDATE categories
        SET name = ?, description = ?
        WHERE id = ?
        `, [name, description, id])
    return result.affectedRows
}

export async function deleteCategory(id) {
    const [result] = await pool.query(`
        DELETE FROM categories
        WHERE id = ?
        `, [id])
    return result.affectedRows
}

/*
async function test() {
    const rows = await getAllCategories()
    console.log(rows)
}
*/
