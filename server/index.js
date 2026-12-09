import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { GoogleGenerativeAI } from '@google/generative-ai'

const app = express()
app.use(cors())
app.use(express.json({ limit: '10mb' }))

const PORT = process.env.PORT || 5000
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me'

app.get('/', (req, res) => {
  res.send('Findit AI Backend is Running!')
})

// --- Mongoose Models ---
const userSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String, required: true },
    role: { type: String, enum: ['user', 'admin'], default: 'user' },
  },
  { timestamps: true },
)

const reportSchema = new mongoose.Schema(
  {
    kind: { type: String, enum: ['lost', 'found'], required: true },
    ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    ownerName: { type: String, required: true },
    itemName: { type: String, required: true },
    category: { type: String, required: true },
    description: { type: String, required: true },
    brand: { type: String, default: 'Unknown' },
    color: { type: String, required: true },
    distinguishingFeatures: { type: String },
    location: { type: String, required: true },
    date: { type: String, required: true },
    approximateTime: { type: String, default: 'Unknown' },
    images: [{ id: String, name: String, size: Number, type: String, url: String }],
    contactPreference: { type: String },
    custodyStatus: { type: String },
    privateIdentifyingDetails: { type: String, select: false },
    status: {
      type: String,
      enum: ['active', 'matched', 'verifying', 'recovered', 'cancelled'],
      default: 'active',
    },
  },
  { timestamps: true },
)

const User = mongoose.model('User', userSchema)
const Report = mongoose.model('Report', reportSchema)

// --- Auth Middleware ---
function requireAuth(req, res, next) {
  const header = req.headers.authorization
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' })
  }
  try {
    req.user = jwt.verify(header.slice(7), JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: 'Invalid or expired token' })
  }
}

// --- Auth Routes ---
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, displayName } = req.body
    if (!email || !password || !displayName) {
      return res.status(400).json({ error: 'email, password, and displayName are required' })
    }
    const existing = await User.findOne({ email: email.toLowerCase() })
    if (existing) return res.status(409).json({ error: 'Email already registered' })

    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({ email, passwordHash, displayName, role: 'user' })
    const token = jwt.sign({ uid: user._id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: '7d',
    })
    res.status(201).json({
      token,
      user: { uid: user._id, email: user.email, displayName: user.displayName, role: user.role },
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findOne({ email: email?.toLowerCase() })
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ error: 'Invalid email or password' })
    }
    const token = jwt.sign({ uid: user._id, email: user.email, role: user.role }, JWT_SECRET, {
      expiresIn: '7d',
    })
    res.json({
      token,
      user: { uid: user._id, email: user.email, displayName: user.displayName, role: user.role },
    })
  } catch (err) {
    res.status(500).json({ error: err.message })
  }
})

// --- Report Routes (Protected) ---
app.get('/api/reports/:kind', requireAuth, async (req, res) => {
  const { kind } = req.params
  if (kind !== 'lost' && kind !== 'found') return res.status(400).json({ error: 'Invalid kind' })
  const items = await Report.find({ kind }).sort({ createdAt: -1 })
  res.json(items)
})

app.post('/api/reports/:kind', requireAuth, async (req, res) => {
  const { kind } = req.params
  if (kind !== 'lost' && kind !== 'found') return res.status(400).json({ error: 'Invalid kind' })
  const doc = await Report.create({
    ...req.body,
    kind,
    ownerId: req.user.uid,
  })
  res.status(201).json(doc)
})

app.patch('/api/reports/:id', requireAuth, async (req, res) => {
  const doc = await Report.findById(req.params.id)
  if (!doc) return res.status(404).json({ error: 'Report not found' })
  if (String(doc.ownerId) !== req.user.uid && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Not authorized' })
  }
  Object.assign(doc, req.body)
  await doc.save()
  res.json(doc)
})

// --- Server-Side Gemini Vision ---
app.post('/api/ai/analyze', requireAuth, async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) return res.status(503).json({ error: 'GEMINI_API_KEY not configured on server' })
  const { imageBase64, mimeType } = req.body
  if (!imageBase64 || !mimeType) return res.status(400).json({ error: 'Missing image data' })

  const genAI = new GoogleGenerativeAI(apiKey)
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' })
  const result = await model.generateContent([
    'Analyze this item photo and return JSON with keys: category, object, color, brand, visible_features, confidence.',
    { inlineData: { data: imageBase64, mimeType } },
  ])
  res.json({ raw: result.response.text() })
})

// --- Start Server ---
async function start() {
  if (!process.env.MONGODB_URI) {
    console.error('Missing MONGODB_URI in server/.env')
    process.exit(1)
  }
  await mongoose.connect(process.env.MONGODB_URI)
  console.log('Connected to MongoDB')
  app.listen(PORT, () => console.log(`FindIt AI API running on http://localhost:${PORT}`))
}

start()
