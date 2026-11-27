import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import path from "node:path"
import { Readable } from "node:stream"
import { fileURLToPath } from "node:url"
import express from "express"
import bcrypt from "bcrypt"

import {
    validateUniversityEmail,
    createSessionToken,
    verifySessionToken,
    getCurrentUserId,
    SESSION_COOKIE_NAME
} from "../middleware/current_user.js"
import {
    ROLES,
    ABILITIES,
    resolveUserAuthContext,
    attachClubToStudent,
    can,
    requireAbility
} from "../middleware/permissions.js"
import { createAuthRouter } from "../routes/auth.js"

const __dirname = path.dirname(fileURLToPath(import.meta.url))

test("validateUniversityEmail enforces @coventry.ac.uk contract", () => {
    assert.deepEqual(validateUniversityEmail("  Potter@Coventry.AC.UK "), {
        valid: true,
        email: "potter@coventry.ac.uk"
    })
    assert.equal(validateUniversityEmail("harry@gmail.com").valid, false)
    assert.equal(validateUniversityEmail("@coventry.ac.uk").valid, false)
    assert.equal(validateUniversityEmail("a@b@coventry.ac.uk").valid, false)
    assert.equal(validateUniversityEmail("").valid, false)
    assert.equal(validateUniversityEmail(null).valid, false)
})

test("session tokens verify, reject tampering/expiry, and parse from Cookie header", () => {
    const token = createSessionToken(2)
    assert.equal(verifySessionToken(token), 2)
    assert.equal(verifySessionToken(token + "x"), null)
    assert.equal(verifySessionToken(createSessionToken(2, -1000)), null)

    const fakeReq = { headers: { cookie: `other=1; ${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}` } }
    assert.equal(getCurrentUserId(fakeReq), 2)
    assert.equal(getCurrentUserId({ headers: {} }), null)
})

test("roles, club attachment, and abilities match specification", () => {
    const harry = resolveUserAuthContext({
        id: 2,
        first_name: "Harry",
        last_name: "Potter",
        site_role: "user",
        clubs: []
    })
    assert.equal(harry.role, ROLES.STUDENT)
    assert.equal(harry.displayName, "Harry")
    assert.equal(can(harry, ABILITIES.CLUB_CREATE), true)
    assert.equal(can(harry, ABILITIES.CLUB_JOIN), true)
    assert.equal(can(harry, ABILITIES.CLUB_LEAVE), true)
    assert.equal(can(harry, ABILITIES.CLUB_MANAGE, { clubId: 10 }), false)
    assert.equal(can(harry, ABILITIES.EVENT_CREATE, { clubId: 10 }), false)
    assert.equal(can(harry, ABILITIES.MEMBER_ACCEPT, { clubId: 10 }), false)
    assert.equal(can(harry, ABILITIES.MEMBER_DECLINE, { clubId: 10 }), false)
    assert.equal(can(harry, ABILITIES.MEMBER_KICK, { clubId: 10 }), false)
    assert.equal(can(harry, ABILITIES.CLUB_APPROVE), false)
    assert.equal(can(harry, ABILITIES.CLUB_DISAPPROVE), false)

    // Student creates club 10 -> club_id attached, becomes leader for club 10 only
    const harryLeader = attachClubToStudent(harry, 10)
    assert.equal(harryLeader.role, ROLES.CLUB_LEADER)
    assert.deepEqual(harryLeader.managedClubIds, [10])
    assert.equal(can(harryLeader, ABILITIES.CLUB_MANAGE, { clubId: 10 }), true)
    assert.equal(can(harryLeader, ABILITIES.EVENT_CREATE, { clubId: 10 }), true)
    assert.equal(can(harryLeader, ABILITIES.MEMBER_ACCEPT, { clubId: 10 }), true)
    assert.equal(can(harryLeader, ABILITIES.MEMBER_DECLINE, { clubId: 10 }), true)
    assert.equal(can(harryLeader, ABILITIES.MEMBER_KICK, { clubId: 10 }), true)
    assert.equal(can(harryLeader, ABILITIES.CLUB_MANAGE, { clubId: 99 }), false)
    assert.equal(can(harryLeader, ABILITIES.MEMBER_KICK, { clubId: 99 }), false)
    assert.equal(can(harryLeader, ABILITIES.CLUB_APPROVE), false)

    const tony = resolveUserAuthContext({
        id: 4,
        first_name: "Tony",
        last_name: "Stark",
        site_role: "admin",
        clubs: []
    })
    assert.equal(tony.role, ROLES.ADMINISTRATOR)
    assert.equal(tony.displayName, "Tony")
    assert.equal(can(tony, ABILITIES.CLUB_MANAGE_ALL), true)
    assert.equal(can(tony, ABILITIES.CLUB_MANAGE, { clubId: 99 }), true)
    assert.equal(can(tony, ABILITIES.CLUB_APPROVE), true)
    assert.equal(can(tony, ABILITIES.CLUB_DISAPPROVE), true)
})

test("requireAbility middleware enforces 401 and 403", async () => {
    const makeRes = () => {
        const res = { statusCode: 200, body: null }
        res.status = (code) => { res.statusCode = code; return res }
        res.send = (body) => { res.body = body; return res }
        return res
    }

    const mw = requireAbility(ABILITIES.CLUB_MANAGE, (req) => req.params.id, async (req) => req.mockUser)

    let nextCalled = false
    const res401 = makeRes()
    await mw({ params: { id: "10" }, mockUser: null }, res401, () => { nextCalled = true })
    assert.equal(res401.statusCode, 401)
    assert.equal(nextCalled, false)

    const res403 = makeRes()
    await mw({
        params: { id: "99" },
        mockUser: attachClubToStudent(resolveUserAuthContext({ id: 2, first_name: "Harry", site_role: "user", clubs: [] }), 10)
    }, res403, () => { nextCalled = true })
    assert.equal(res403.statusCode, 403)
    assert.equal(nextCalled, false)

    const resOk = makeRes()
    await mw({
        params: { id: "10" },
        mockUser: attachClubToStudent(resolveUserAuthContext({ id: 2, first_name: "Harry", site_role: "user", clubs: [] }), 10)
    }, resOk, () => { nextCalled = true })
    assert.equal(nextCalled, true)
})

test("auth router logs in Harry, Jayce, Tony, enforces @coventry.ac.uk, and logs out", async () => {
    const accounts = [
        {
            id: 2, username: "potter", first_name: "Harry", last_name: "Potter",
            site_role: "user", email: "potter@coventry.ac.uk",
            password_hash: await bcrypt.hash("potter123", 4), clubs: []
        },
        {
            id: 3, username: "talis", first_name: "Jayce", last_name: "Talis",
            site_role: "user", email: "talis@coventry.ac.uk",
            password_hash: await bcrypt.hash("talis123", 4), clubs: []
        },
        {
            id: 4, username: "stark", first_name: "Tony", last_name: "Stark",
            site_role: "admin", email: "stark@coventry.ac.uk",
            password_hash: await bcrypt.hash("stark123", 4), clubs: []
        }
    ]

    const app = express()
    app.use(express.json())
    app.use("/api/auth", createAuthRouter({
        getUserByEmail: async (email) => accounts.find((u) => u.email === email),
        getUserWithClubs: async (id) => {
            const u = accounts.find((a) => a.id === id)
            if (!u) return undefined
            const { password_hash, ...safe } = u
            return resolveUserAuthContext({ ...safe, name: `${u.first_name} ${u.last_name}` })
        }
    }))

    const dispatch = (method, urlPath, body) => new Promise((resolve, reject) => {
        const payload = body === undefined ? Buffer.alloc(0) : Buffer.from(JSON.stringify(body))
        const req = Readable.from(payload.length ? [payload] : [])
        req.method = method
        req.url = `/api/auth${urlPath}`
        req.headers = body === undefined ? {} : {
            "content-type": "application/json",
            "content-length": String(payload.length)
        }

        const headers = {}
        const res = {
            statusCode: 200,
            setHeader(name, value) { headers[name.toLowerCase()] = value },
            getHeader(name) { return headers[name.toLowerCase()] },
            status(code) { this.statusCode = code; return this },
            send(data) {
                resolve({ status: this.statusCode, headers, body: data })
                return this
            }
        }

        app.handle(req, res, reject)
    })

    const badDomain = await dispatch("POST", "/login", { email: "potter@gmail.com", password: "potter123" })
    assert.equal(badDomain.status, 400)

    const badPass = await dispatch("POST", "/login", { email: "potter@coventry.ac.uk", password: "wrong" })
    assert.equal(badPass.status, 401)

    for (const [email, password, expectedName, expectedRole] of [
        ["potter@coventry.ac.uk", "potter123", "Harry", "student"],
        ["talis@coventry.ac.uk", "talis123", "Jayce", "student"],
        ["stark@coventry.ac.uk", "stark123", "Tony", "administrator"]
    ]) {
        const res = await dispatch("POST", "/login", { email, password })
        assert.equal(res.status, 200)
        const cookie = res.headers["set-cookie"]
        assert.ok(cookie?.includes(`${SESSION_COOKIE_NAME}=`) && cookie.includes("HttpOnly"))
        assert.equal(res.body.displayName, expectedName)
        assert.equal(res.body.role, expectedRole)
        assert.equal("password_hash" in res.body, false)
    }

    const logoutRes = await dispatch("POST", "/logout")
    assert.equal(logoutRes.status, 200)
    assert.ok(logoutRes.headers["set-cookie"]?.includes("Max-Age=0"))
})

test("seed.sql contains Harry, Jayce, Tony with valid bcrypt hashes and no Aruzhan", async () => {
    const seedSql = fs.readFileSync(path.join(__dirname, "../../seed.sql"), "utf8")
    assert.equal(seedSql.includes("Aruzhan"), false)

    const expected = [
        ["potter@coventry.ac.uk", "potter123"],
        ["talis@coventry.ac.uk", "talis123"],
        ["stark@coventry.ac.uk", "stark123"]
    ]
    for (const [email, password] of expected) {
        const match = seedSql.match(new RegExp(`'${email.replace(".", "\\.")}',\\s*'([^']+)'`))
        assert.ok(match, `Missing seed entry for ${email}`)
        assert.equal(await bcrypt.compare(password, match[1]), true)
    }
})
