import { getAllAnnouncements, getAnnouncementById, 
        createAnnouncement, updateAnnouncement, 
        deleteAnnouncement } from "../db/announcements.js";
import express from "express"

const router = express.Router()
export default router;

//=============================================================================================================================\\
//                                                  Announcements
//=============================================================================================================================\\

router.get("/", async (req, res, next) => {
    try { 
        const announcements = await getAllAnnouncements()
        res.status(200).send(announcements)
    } catch (err) { next(err) }
})

router.get("/:id", async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        const announcement = await getAnnouncementById(id)
        if (!announcement || announcement.length === 0) return res.status(404).send("Announcement not found")
        res.status(200).send(announcement)
    } catch (err) { next(err) }
})

router.post("/", async (req, res, next) => {
    try {
        const { club_id, author_id, title, content } = req.body
        club_id = parseInt(club_id)
        if (!author_id || !title || !content) {
            return res.status(400).send("Author's User ID, title, and content required")
        }
        const announcement = await createAnnouncement(club_id, author_id, title, content)
        if (!announcement || announcement.length === 0) return res.status(500).send("Could not create an announcement")
        res.status(201).send("New announcement is created")
    } catch (err) { next(err) }
})

// fix patches
router.patch("/:id", async (req, res, next) => {
    try{
        const id = parseInt(req.params.id) 
        const announcement = await getAnnouncementById(id)

        const updates = req.body
        for (let key in updates) {
            if (updates[key] !== undefined) {
                announcement[key] = updates[key]
            }
        }
        if (!announcement.title || !announcement.content) {
            return res.status(400).send("Title and content required")
        }
        announcement = await updateAnnouncement(id, club_id, title, content)
        if (!announcement || announcement.length === 0) return res.status(404).send("Announcement not found")
        res.status(200).send("Announcement is updated")
    } catch (err) { next(err) }
})

router.delete("/:id", async (req, res, next) => {
    try { 
        const id = parseInt(req.params.id)
        const announcement = await deleteAnnouncement(id)
        if (!announcement || announcement.length === 0) return res.status(404).send("Announcement not found")
        res.status(200).send("Announcement is deleted")
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Error Handling
//=============================================================================================================================\\

router.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).send("Something broke.")
})

