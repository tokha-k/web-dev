import { createCategory, getAllCategories, 
        getCategoryById, deleteCategory, 
        updateCategory } from "../db/categories.js"
import { getClubByCategoryId } from "../db/clubs.js"
import express from "express"

const router = express.Router()
export default router;

//=============================================================================================================================\\
//                                                  Categories Information
//=============================================================================================================================\\

router.get("/", async (req, res, next) => {
    try {
        const categories = await getAllCategories()
        res.status(200).send(categories)
    } catch (err) { next(err) }
})

router.get("/:id", async (req, res, next) => {
    try {
        const id = parseINT(req.params.id)
        const category = await getCategoryById(id)
        if (!category || category.length === 0) return res.status(404).send("Category not found")
        res.status(200).send(category)
    } catch (err) { next(err) }
}) 

router.post("/", async (req, res, next) => {
    try {
        const { name, description } = req.body
        const category = await createCategory(name, description)
        if (!category || category.length === 0) return res.status(500).send("Could not create category")
        res.status(201).send("Category is created")
    } catch (err) { next(err) }
})

// fix patches
router.patch("/:id", async (req, res, next) => {
    try {
        const id = parseInt(req.params.id) 
        const { name, description } = req.body
        const category = await updateCategory(id, name, description)
        if (!category || category.length === 0) return res.status(404).send("Category not found")
        res.status(200).send("Category is updated")
    } catch (err) { next(err) }
})

router.delete("/:id", async (req, res, next) => {
    try {
        const id = parseInt(req.params.id) 
        const category = await deleteCategory(id)
        if (!category || category.length === 0) return res.status(404).send("Category not found")
        res.status(200).send("Category is deleted")
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Club Information
//=============================================================================================================================\\

router.get("/:id/clubs", async (req, res, next) => {
    try {
        const category_id = parseInt(req.params.id)
        const clubs = await getClubByCategoryId(category_id)
        res.status(200).send(clubs)
    } catch (err) { next(err) }
})


//=============================================================================================================================\\
//                                                  Error Handling
//=============================================================================================================================\\

router.use((err, req, res, next) => {
    console.error(err.stack)
    res.status(500).send("Something broke.")
})

