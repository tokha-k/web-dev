import { getAllClubs, getClubById, 
        createClub, updateClubInfo, 
        deleteClub } from "../db/clubs.js"
import { createMembership, updateMembershipRole, 
        deleteMembership, getMembershipsByClubId } from "../db/club_memberships.js"
import { createClubJoinRequest, updateClubJoinRequest,
        getClubJoinRequestByClub, getClubJoinRequestByID, 
        deleteRejectedClubJoinRequests } from "../db/club_join_requests.js"
import { getAnnouncementByClubId } from "../db/announcements.js"
import { getEventsByClubId } from "../db/events.js"
import express from "express"

const router = express.Router()
export default router;

//=============================================================================================================================\\
//                                                  Club Information
//=============================================================================================================================\\

router.get("/", async (req, res, next) => {
    try {
        const clubs = await getAllClubs()
        res.status(200).send(clubs)
    } catch (err) { next(err) }
    
})

router.get("/:id", async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        const club = await getClubById(id)
        if (!club || club.length === 0) return res.status(404).send("Club not found")
        res.status(200).send(club)
    } catch (err) { next(err) }
})

// work on json, add activites
router.post("/", async (req, res, next) => {
    try {
        const { name, category_id, description, activities } = req.body
        category_id = parseInt(category_id)

        const activities_list = activities.split(",")
        for (let i = 0; i < activities_list.length; i++) {
            activities_list[i] = activities_list[i].trim()
        }

        if (!name || !category_id || !description) return res.status(400).send("Name, category, and description required")
        const file = req.files?.uploadedFile
        const picturePath = file
            ? await saveImage(file, "events", "banner")
            : undefined

        const club = await createClub(name, category_id, description, picturePath)
        if (!club || club.length === 0) return res.status(500).send("Could not create club")
        res.status(201).send("Club was created!")
    } catch (err) { next(err) }
})

// fix patches
router.patch("/:id", async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        const { name, category_id, description, activities } = req.body
        category_id = parseInt(category_id)

        const activities_list = activities.split(",")
        for (let i = 0; i < activities_list.length; i++) {
            activities_list[i] = activities_list[i].trim()
        }

        const file = req.files?.uploadedFile
        const picturePath = file
            ? await saveImage(file, "events", "banner")
            : undefined

        const club = await updateClubInfo(id, name, category_id, description, picturePath)
        res.send(club)
    } catch (err) { next(err) }
})

router.delete("/:id", async (req, res, next) => {
    try {
        const id = parseInt(req.params.id)
        const club = await deleteClub(id)
        if (!club || club.length === 0) return res.status(404).send("Club was not deleted. Club not found")
        res.status(200).send("Club is deleted")
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Club Memberships
//=============================================================================================================================\\

router.get("/:id/memberships", async (req, res, next) => {
    try {
        const club_id = parseInt(req.params.club_id)
        const club_memberships = await getMembershipsByClubId(club_id)
        res.status(200).send(club_memberships)
    } catch (err) { next(err) }
})

router.post("/:id/memberships", async (req, res, next) => {
    try {
        const club_id = parseInt(req.params.id)
        const { user_id, role } = req.body
        user_id = parseInt(user_id)
        if (!role) role = "member"
        if (!user_id) return res.status(400).send("User required")
        const club_membership = await createMembership(club_id, user_id, role)
        if (!club_membership || club_membership.length === 0) return res.status(500).send("Could not create membership")
        res.status(201).send("Club membership created")
    } catch (err) { next(err) }
})

// fix patches
router.patch("/:id/memberships", async (req, res, next) => {
    const club_id = parseInt(req.params.id)
    const { user_id, role } = req.body
    user_id = parseInt(user_id)
    const club_membership = await updateMembershipRole(club_id, user_id, role)
    res.send(club_membership)
})

router.delete("/:id/memberships", async (req, res, next) => {
    try {
        const club_id = parseInt(req.params.id)
        const { user_id } = req.body
        user_id = parseInt(user_id)
        if (!user_id) return res.status(400).send("User required")
        const club_membership = await deleteMembership(club_id, user_id)
        if (!club_membership || club_membership.length === 0) return res.status(404).send("Membership not found")
        res.status(200).send("Membership was deleted")
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Club Join Requests
//=============================================================================================================================\\

router.get("/:id/join_requests", async (req, res, next) => {
    try {
        const club_id = parseInt(req.params.id)
        const join_request = await getClubJoinRequestByClub(club_id)
        res.status(200).send(join_request)
    } catch (err) { next(err) }
})

router.get("/:id/join_requests/individual_request", async (req, res) => {
    try {
        const { request_id } = req.body
        request_id = parseInt(request_id)
        if (!request_id) return res.status(400).send("Request ID required")
        const join_request = await getClubJoinRequestByID(request_id)
        if (!join_request || join_request.length === 0) return res.status(404).send("Join request not found")
        res.status(200).send(join_request)
    } catch (err) { next(err) }
})

router.post("/:id/join_requests", async (req, res, next) => {
    try {
        const club_id = parseInt(req.params.id)
        const { user_id } = req.body
        user_id = parseInt(user_id)
        if (!user_id) return res.status(400).send("User ID required")
        const join_request = await createClubJoinRequest(club_id, user_id)
        if (!join_request || join_request === 0) return res.status(500).send("Could not create join request")
        res.status(201).send("Join request is created")
    } catch (err) { next(err) }
})

// fix patches
router.patch("/:id/join_requests", async (req, res, next) => {
    const { id, status } = req.body
    id = parseInt(id)
    const join_request = await updateClubJoinRequest(id, status)
    res.send(join_request)
})

router.delete("/:id/join_requests", async (req, res, next) => {
    try {
        const club_id = parseInt(req.params.id)
        const join_request = await deleteRejectedClubJoinRequests(club_id)
        if (!join_request || join_request.length === 0) return res.status(404).send("Join request not found")
        res.status(200).send("Join request is deleted")
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Announcements
//=============================================================================================================================\\

router.get("/:id/announcements", async (req, res, next) => {
    try {
        const club_id = parseInt(req.params.id)
        const announcements = await getAnnouncementByClubId(club_id)
        res.status(200).send(announcements)
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Event Information
//=============================================================================================================================\\

router.get("/:id/events", async (req, res, next) => {
    try {
        const club_id = parseInt(req.params.id)
        const events = await getEventsByClubId(club_id)
        res.status(200).send(events)
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Error Handling
//=============================================================================================================================\\

router.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).send("Something broke.")
})

