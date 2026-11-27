import { pool } from './pool.js';
import { getCategoryById } from './categories.js';

export const DEFAULT_CLUB_BANNER = '/images/clubs/placeholder-club.svg';

export async function clubNameTaken(name) {
    const [result] = await pool.query(`
        SELECT id FROM clubs
        WHERE name = ?
        `, [name])
    return result.length > 0
}

export async function pendingApplicationExists(name) {
    const [result] = await pool.query(`
        SELECT id FROM club_applications
        WHERE proposed_name = ? AND status = 'pending'
        `, [name])
    return result.length > 0
}

export async function categoryExists(id) {
    const category = await getCategoryById(id)
    return category !== undefined
}

export async function findUserIdByEmail(email) {
    const [result] = await pool.query(`
        SELECT id FROM users
        WHERE email = ?
        `, [email])
    return result[0]?.id ?? null
}

// One transaction: if the notification fails, the application is not saved either.
export async function createApplication(fields) {
    const { applicantId, applicantName, clubName, categoryId, banner,
            vicePresidentId, purpose, expectedOutcomes } = fields

    const connection = await pool.getConnection()
    try {
        await connection.beginTransaction()

        const [result] = await connection.query(`
            INSERT INTO club_applications
                (applicant_id, proposed_name, category_id, banner,
                 vice_president_id, purpose, expected_outcomes, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')
            `, [applicantId, clubName, categoryId, banner, vicePresidentId, purpose, expectedOutcomes])

        // One notification for every admin.
        await connection.query(`
            INSERT INTO notifications (user_id, title, message, type)
            SELECT id, 'New club application', ?, 'new request'
            FROM users
            WHERE site_role = 'admin'
            `, [`${applicantName} applied to start ${clubName}.`])

        await connection.commit()
        return result.insertId
    } catch (err) {
        await connection.rollback()
        throw err
    } finally {
        connection.release()
    }
}

export async function getPendingApplications() {
    const [result] = await pool.query(`
        SELECT
            ca.id,
            ca.applicant_id,
            ca.proposed_name,
            ca.category_id,
            ca.banner,
            ca.vice_president_id,
            ca.purpose,
            ca.expected_outcomes,
            ca.status,
            ca.created_at,
            c.name AS category_name,
            CONCAT(a.first_name, ' ', a.last_name) AS applicant_name,
            a.email AS applicant_email,
            CONCAT(vp.first_name, ' ', vp.last_name) AS vice_president_name,
            vp.email AS vice_president_email
        FROM club_applications ca
        JOIN users a ON a.id = ca.applicant_id
        JOIN categories c ON c.id = ca.category_id
        LEFT JOIN users vp ON vp.id = ca.vice_president_id
        WHERE ca.status = 'pending'
        ORDER BY ca.created_at DESC, ca.id DESC
        `)
    return result
}

export async function approveApplication(applicationId, reviewerId) {
    const connection = await pool.getConnection()
    try {
        await connection.beginTransaction()

        const [rows] = await connection.query(`
            SELECT * FROM club_applications
            WHERE id = ?
            FOR UPDATE
            `, [applicationId])
        const app = rows[0]
        if (!app) {
            await connection.rollback()
            return { status: 404, error: 'Application not found.' }
        }
        if (app.status !== 'pending') {
            await connection.rollback()
            return { status: 409, error: 'Application was already reviewed.' }
        }

        let clubId
        try {
            const [clubResult] = await connection.query(`
                INSERT INTO clubs (name, category_id, description, banner, activities)
                VALUES (?, ?, ?, ?, ?)
                `, [app.proposed_name, app.category_id, app.purpose, app.banner || DEFAULT_CLUB_BANNER, JSON.stringify([])])
            clubId = clubResult.insertId
        } catch (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                await connection.rollback()
                return { status: 409, error: 'A club with this name already exists.' }
            }
            throw err
        }

        await connection.query(`
            INSERT INTO club_memberships (club_id, user_id, role)
            VALUES (?, ?, 'leader')
            ON DUPLICATE KEY UPDATE role = 'leader'
            `, [clubId, app.applicant_id])

        if (app.vice_president_id) {
            await connection.query(`
                INSERT IGNORE INTO club_memberships (club_id, user_id, role)
                VALUES (?, ?, 'assistant')
                `, [clubId, app.vice_president_id])
        }

        await connection.query(`
            UPDATE club_applications
            SET status = 'approved', reviewed_by = ?, reviewed_at = NOW(), approved_club_id = ?
            WHERE id = ?
            `, [reviewerId, clubId, applicationId])

        await connection.query(`
            INSERT INTO notifications (user_id, title, message, type)
            VALUES (?, 'Club application approved', ?, 'request update')
            `, [app.applicant_id, `Your application for ${app.proposed_name} was approved! The club is now visible to everyone.`])

        await connection.commit()
        return {
            status: 200,
            clubId,
            message: `${app.proposed_name} has been approved and added to the clubs list.`
        }
    } catch (err) {
        await connection.rollback()
        throw err
    } finally {
        connection.release()
    }
}

export async function declineApplication(applicationId, reviewerId, reason = null) {
    const connection = await pool.getConnection()
    try {
        await connection.beginTransaction()

        const [rows] = await connection.query(`
            SELECT * FROM club_applications
            WHERE id = ?
            FOR UPDATE
            `, [applicationId])
        const app = rows[0]
        if (!app) {
            await connection.rollback()
            return { status: 404, error: 'Application not found.' }
        }
        if (app.status !== 'pending') {
            await connection.rollback()
            return { status: 409, error: 'Application was already reviewed.' }
        }

        await connection.query(`
            UPDATE club_applications
            SET status = 'rejected', reviewed_by = ?, reviewed_at = NOW(), rejection_reason = ?
            WHERE id = ?
            `, [reviewerId, reason, applicationId])

        await connection.query(`
            INSERT INTO notifications (user_id, title, message, type)
            VALUES (?, 'Club application declined', ?, 'request update')
            `, [app.applicant_id, `Your application for ${app.proposed_name} was declined.`])

        await connection.commit()
        return {
            status: 200,
            message: `${app.proposed_name} application was declined.`
        }
    } catch (err) {
        await connection.rollback()
        throw err
    } finally {
        connection.release()
    }
}
