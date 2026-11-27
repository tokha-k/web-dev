import { getAllEvents, getEventById, 
        createEvent, updateEvent, 
        deleteEvent } from "../db/events.js"
import { getEventRegistrationsByEventId, createEventRegistration, 
        updateEventRegistrationStatus, declinePendingEventRegistrationsByEventId, 
        deleteEventRegistration } from "../db/event_registrations.js"
import { saveImage } from "../db/save_image.js"
import express from "express"

const router = express.Router()
export default router;

//=============================================================================================================================\\
//                                                  Event Information
//=============================================================================================================================\\

router.get("/", async (req, res, next) => {
    try {
        const events = await getAllEvents()
        res.status(200).send(events)
    } catch (err) { next(err) }
})

router.get("/:id", async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        const event = await getEventById(id)
        if (!event || event.length === 0) return res.status(404).send("Event not found")
        res.status(200).send(event)
    } catch (err) { next(err) }
})

router.post("/", async (req, res, next) => {
    try{
        const { title, club_id, description, event_date, 
                location, is_registration_open } = req.body
        club_id = parseInt(club_id)
        event_date = Date(event_date)

        if (!title || !club_id || !description || !event_date || !location || is_registration_open === undefined) {
            return res.status(400).send("Title, Club ID, description, event date, location, and registration status required")
        } 

        const file = req.files?.uploadedFile
        const picturePath = file
            ? await saveImage(file, "events", "banner")
            : undefined

        const event = await createEvent(title, club_id, description, event_date, 
                                        location, is_registration_open, picturePath)
    
        if (!event || event.length === 0) return res.status(500).send("Could not create an event")
        res.status(201).send("Event is created")
    } catch(err) { next(err) }
})

// fix patches
router.patch("/:id", async (req, res, next) => {
    try{
        const id = parseInt(req.params.id)
        const { title, description, event_date, 
                location, is_registration_open } = req.body
        event_date = Date(event_date)

        if (!title || !description || !event_date || !location || is_registration_open === undefined) {
            return res.status(400).send("Title, description, event date, location, and registration status required")
        } 

        const file = req.files?.uploadedFile
        const picturePath = file
            ? await saveImage(file, "events", "banner")
            : undefined

        const event = await updateEvent(id, title, description, event_date, 
                                        location, is_registration_open, picturePath)

        if (!event || event.length === 0) return res.status(404).send("Event not found")
        res.status(200).send("Event is updated")
    } catch(err) { next(err) }
})

router.delete("/:id", async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        const event = await deleteEvent(id)
        if (!event || event.length === 0) return res.status(404).send("Event not found")
        res.status(200).send("Event is deleted")
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Event Registrations
//=============================================================================================================================\\

router.get("/:id/registrations", async (req, res, next) => {
    try {
        const event_id = parseInt(req.params.id)
        const event_registrations = await getEventRegistrationsByEventId(event_id)
        res.status(200).send(event_registrations)
    } catch (err) { next(err) }
})

router.post("/:id/registrations", async (req, res, next) => {
    try {
        const event_id = parseInt(req.params.id)
        const { user_id, status } = req.body
        user_id = parseInt(user_id)

        if (!user_id || !status) return res.status(400).send("User ID and status required")
        const event_registration = await createEventRegistration(event_id, user_id, status)
        if (!event_registration || event_registration.length === 0) return res.status(500).send("Could not create event registration")
        res.status(201).send("Event registration was created")
    } catch (err) { next(err) }
})

// fix patches
router.patch("/:id/registrations", async (req, res, next) => {
    try {
        const event_id = parseInt(req.params.id)
        const { user_id, status } = req.body
        user_id = parseInt(user_id)

        if (!user_id || !status) return res.status(400).send("User ID and status required")
        const event_registration = await updateEventRegistrationStatus(event_id, user_id, status)
        if (!event_registration || event_registration.length === 0) return res.status(404).send("Event Registration not found")
        res.status(200).send("Event registration is updated")
    } catch (err) { next(err) } 
})

// fix patches
router.patch("/:id/registrations/decline", async (req, res, next) => {
    try {
        const event_id = parseInt(req.params.id)
        await declinePendingEventRegistrationsByEventId(event_id)
        res.status(200).send("Pending Event Registrations declined")
    } catch (err) { next(err) } 
})

router.delete("/:id/registrations", async (req, res, next) => {
    try {
        const event_id = parseInt(req.params.id)
        const { user_id } = req.body
        user_id = parseInt(user_id)
        
        if (!user_id) return res.status(400).send("User ID required")
        const event_registration = await deleteEventRegistration(event_id, user_id)
        if (!event_registration || event_registration.length === 0) return res.status(404).send("Event not found")
        res.status(200).send("Event Registration is deleted")
    } catch (err) { next(err) } 
})


//=============================================================================================================================\\
//                                                  Error Handling
//=============================================================================================================================\\

router.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).send("Something broke.")
})

