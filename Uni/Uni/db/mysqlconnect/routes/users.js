import { getAllUsers, getUserById, 
        createUser, updateUserInfo, 
        updateUserPassword, updateUserProfilePicture,
        deleteUser } from "../db/users.js"
import { getUserPreferenceByUserId, 
        createUserPreference, 
        updateUserPreference } from "../db/user_preferences.js"
import { getMembershipsByUserId } from "../db/club_memberships.js"
import { getClubJoinRequestByUser } from "../db/club_join_requests.js"
import { getEventRegistrationsByUserId } from "../db/event_registrations.js"
import { createNotification, getNotificationsByUser, 
        readAllNotifications, readNotification, 
        deleteReadNotifications } from "../db/notifications.js"
import { saveImage } from "../db/save_image.js"
import express from "express"

const router = express.Router()
export default router;

//=============================================================================================================================\\
//                                                  User Information
//=============================================================================================================================\\

router.get("/", async (req, res, next) => {
    try {    
        const users = await getAllUsers()
        res.status(200).send(users)
    } catch (err) { next(err) }
})

router.get("/:id", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const user = await getUserById(user_id)
        if (!user || user.length === 0) return res.status(404).send("User not found")
        res.status(200).send(user)
    } catch (err) { next(err) }
})

router.post("/", async (req, res, next) => {
    try {
        const { username, first_name, last_name, email, password, site_role = "user" } = req.body
        if (!username || !first_name || !last_name || !email || !password) {
            return res.status(400).send("Username, first and last names, email, and password are required")
        }
        const user = await createUser(username, first_name, last_name, email, password, site_role)
        if (!user || user.length === 0) return res.status(500).send("Could not create user")
        res.status(201).send("New user is created")
    } catch (err) { next(err) }
})

// fix patches
router.patch("/:id", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const { username, first_name, last_name, email } = req.body
        if (!username || !first_name || !last_name || !email) {
            return res.status(400).send("Username, first and last names, and email are required")
        }
        const user = await updateUserInfo(user_id, username, first_name, last_name, email)
        if (!user || user.length === 0) return res.status(404).send("User not found")
        res.status(200).send("User information is changed")
    } catch (err) { next(err) }
})

// fix patches
router.patch("/:id/profile_picture", async (req, res, next) => {
    try{
        if(!req.files || Object.keys(req.files).length === 0){
            return res.status(400).send("No file was uploaded.");
        }

        const user_id = parseInt(req.params.id)
        const picturePath = await saveImage(req.files.uploadedFile, "users", "profile_picture")
        const result = await updateUserProfilePicture(user_id, picturePath)
        if (!result || result.length === 0) return res.status(404).send("User not found")
        res.status(200).send(`Profile picture changed to ${picturePath}`)
    } catch(err) { next(err) }
})

// fix patches
router.patch("/:id/password", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const { password } = req.body
        if (!password) return res.status(400).send("Password is required")
        const user = await updateUserPassword(user_id, password)
        if (!user || user.length === 0) return res.status(404).send("User not found")
        res.status(200).send("Password changed")
    } catch (err) { next(err) }
})

router.delete("/:id", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const user = await deleteUser(user_id)
        if (!user || user.length === 0) return res.status(404).send("User not found")
        res.status(200).send("User is deleted")
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  User Preferences
//=============================================================================================================================\\

router.get("/:id/preferences", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const user_preference = await getUserPreferenceByUserId(user_id)
        if (!user_preference || user_preference.length === 0) return res.status(404).send("User preference not found.")
        res.status(200).send(user_preference)
    } catch (err) { next(err) }
})

router.post("/:id/preferences", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const user_preference = await createUserPreference(user_id)
        if (!user_preference || user_preference.length === 0) return res.status(404).send("User preference not found")
        res.status(201).send("User Preference created!")
    } catch (err) { next(err) }
})

// fix patches
router.patch("/:id/preferences", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const { theme, is_email_notifications, is_event_reminders } = req.body
        is_email_notifications = Boolean(is_email_notifications)
        is_event_reminders = Boolean(is_event_reminders)

        if (!theme || is_email_notifications === undefined || is_event_reminders === undefined) {
            return res.status(400).send("Theme, email notifications, and event reminder preferences required")
        }

        const user_preference = await updateUserPreference(user_id, theme, is_email_notifications, is_event_reminders)
        if (!user_preference || user_preference.length === 0) return res.status(404).send("User preference not found")
        res.status(200).send("User Preference changed!")
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Club Join Requests
//=============================================================================================================================\\

router.get("/:id/join_requests", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const join_request = await getClubJoinRequestByUser(user_id)
        res.status(200).send(join_request)
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Club Memberships
//=============================================================================================================================\\

router.get("/:id/club_memberships", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const club_memberships = await getMembershipsByUserId(user_id)
        res.status(200).send(club_memberships)
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Event Registrations
//=============================================================================================================================\\

router.get("/:id/event_registrations", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const event_registrations = await getEventRegistrationsByUserId(user_id)
        res.status(200).send(event_registrations)
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Notifications
//=============================================================================================================================\\

router.get("/:id/notifications", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const notifications = await getNotificationsByUser(user_id)
        res.status(200).send(notifications)
    } catch (err) { next(err) }

})

router.post("/:id/notifications", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        const { title, message, type } = req.body
        if (!title || !message || !type) return res.status(400).send("Title, message, and type required")
        const notification = await createNotification(user_id, title, message, type)
        if (!notification || notification.length === 0) return res.status(500).send("Could not create a notification")
        res.status(201).send("Notification created")
    } catch (err) { next(err) }
})

router.patch("/:id/notifications/read_single", async (req, res, next) => {
    try {
        const { id } = req.body
        id = parseInt(id)
        if (!id) return res.status(400).send("Notification ID required")
        const notification = await readNotification(id)
        if (!notification || notification.length === 0) return res.status(404).send("Notification not found")
        res.status(200).send("Notification read")
    } catch (err) { next(err) }
})

router.patch("/:id/notifications", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        await readAllNotifications(user_id)
        res.status(200).send("All notifications read")
    } catch (err) { next(err) }
})

router.delete("/:id/notifications", async (req, res, next) => {
    try {
        const user_id = parseInt(req.params.id)
        await deleteReadNotifications(user_id)
        res.status(200).send("Read notifications deleted")
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Error Handling
//=============================================================================================================================\\

router.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).send("Something broke.")
})

