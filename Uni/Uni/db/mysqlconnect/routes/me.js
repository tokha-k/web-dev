import express from "express"
import { getUserWithClubs } from "../db/users.js"
import { getNotificationsByUser } from "../db/notifications.js"
import { getCurrentUserId } from "../middleware/current_user.js"

const router = express.Router()
export default router;

//==============================================================\\
//                    Temporary for testing
//==============================================================\\

router.get("/", async (req, res, next) => {
    try {
        const user_id = getCurrentUserId(req)
        if (user_id === null) return res.status(401).send({ error: "Please log in first." })
        const user = await getUserWithClubs(user_id)
        if (!user) return res.status(404).send({ error: "User not found" })
        res.send(user)
    } catch (err) {
        next(err)
    }
})

router.get("/notifications", async (req, res, next) => {
    try {
        const user_id = getCurrentUserId(req)
        if (user_id === null) return res.status(401).send({ error: "Please log in first." })
        const notifications = await getNotificationsByUser(user_id)
        res.send(notifications)
    } catch (err) {
        next(err)
    }
})
