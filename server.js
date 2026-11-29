import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// In-memory stores for public forms (newsletter, contact, partner, guest chef bookings)
const newsletterSubscribers = new Set();
const contactTickets = [];
const partnerApplications = [];
const chefBookings = [];

app.post('/api/newsletter', (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  if (!email || !email.includes('@') || !email.includes('.')) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  newsletterSubscribers.add(email);
  return res.json({ ok: true, email });
});

app.post('/api/contact', (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const topic = typeof req.body?.topic === 'string' ? req.body.topic.trim() : 'general';
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

  if (name.length < 2 || !email.includes('@') || message.length < 4) {
    return res.status(400).json({ error: 'Invalid contact details.' });
  }
  const ticketId = `CB-MSG-${Math.floor(1000 + Math.random() * 9000)}`;
  contactTickets.push({ ticketId, name, email, topic, message, createdAt: Date.now() });
  return res.status(201).json({ ok: true, ticketId });
});

app.post('/api/partner', (req, res) => {
  const businessName = typeof req.body?.businessName === 'string' ? req.body.businessName.trim() : '';
  const contactName = typeof req.body?.contactName === 'string' ? req.body.contactName.trim() : '';
  const phone = typeof req.body?.phone === 'string' ? req.body.phone.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
  const partnerType = typeof req.body?.partnerType === 'string' ? req.body.partnerType.trim() : 'restaurant';
  const city = typeof req.body?.city === 'string' ? req.body.city.trim() : 'Ibadan, Oyo';

  if (businessName.length < 2 || contactName.length < 2 || phone.length < 7 || !email.includes('@')) {
    return res.status(400).json({ error: 'Invalid partner application.' });
  }
  const applicationId = `CB-PTR-${Math.floor(1000 + Math.random() * 9000)}`;
  partnerApplications.push({
    applicationId,
    partnerType,
    city,
    businessName,
    contactName,
    phone,
    email,
    createdAt: Date.now(),
  });
  return res.status(201).json({ ok: true, applicationId });
});

app.post('/api/bookings', (req, res) => {
  const bookingRef =
    typeof req.body?.bookingRef === 'string' && req.body.bookingRef.trim()
      ? req.body.bookingRef.trim()
      : `CHEF-${Math.floor(1000 + Math.random() * 9000)}`;
  chefBookings.push({ ...req.body, bookingRef, createdAt: Date.now() });
  return res.status(201).json({ ok: true, bookingRef });
});

app.get('/', (_req, res) => {
  res.sendFile(path.join(__dirname, 'cravebowl.html'));
});

app.use((_req, res) => {
  res.sendFile(path.join(__dirname, 'cravebowl.html'));
});

app.listen(PORT, HOST, () => {
  console.log(`CraveBowl server listening on http://${HOST}:${PORT}`);
});
