import express from "express"
import bcrypt from "bcrypt"
import { getUserByEmail as defaultGetUserByEmail, getUserWithClubs as defaultGetUserWithClubs } from "../db/users.js"
import { validateUniversityEmail, setSessionCookie, clearSessionCookie } from "../middleware/current_user.js"

/** Build the authentication router (accepts DB dependencies for testing). */
export function createAuthRouter({
    getUserByEmail = defaultGetUserByEmail,
    getUserWithClubs = defaultGetUserWithClubs
} = {}) {
    const router = express.Router()

    router.post("/login", async (req, res, next) => {
        try {
            const emailCheck = validateUniversityEmail(req.body?.email)
            if (!emailCheck.valid) {
                return res.status(400).send({ error: emailCheck.error })
            }

            const password = req.body?.password
            if (typeof password !== "string" || password.length === 0) {
                return res.status(400).send({ error: "Please enter your email and password." })
            }

            const user = await getUserByEmail(emailCheck.email)
            if (!user || !(await bcrypt.compare(password, user.password_hash))) {
                return res.status(401).send({ error: "Invalid email or password." })
            }

            setSessionCookie(res, user.id)
            const fullUser = await getUserWithClubs(user.id)
            if (!fullUser) return res.status(404).send({ error: "User not found." })
            res.status(200).send(fullUser)
        } catch (err) {
            next(err)
        }
    })

    router.post("/logout", (req, res) => {
        clearSessionCookie(res)
        res.status(200).send({ message: "Signed out." })
    })

    router.use((err, req, res, next) => {
        console.error(err.stack)
        res.status(500).send({ error: "Something went wrong on the server." })
    })

    return router
}

export default createAuthRouter()
