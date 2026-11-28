# PujaQuick Demo Accounts

## Demo Accounts for Testing

### 1. Customer Account
- **Email:** customer@demo.com
- **Password:** demo123
- **Name:** Demo Customer
- **Phone:** +91 98765 43210
- **Role:** CUSTOMER

### 2. Pujari Account
- **Email:** pujari@demo.com
- **Password:** demo123
- **Name:** Pandit Rajesh Sharma
- **Phone:** +91 98765 43211
- **Role:** PUJARI

### 3. Admin Account
- **Email:** admin@demo.com
- **Password:** demo123
- **Name:** Admin User
- **Phone:** +91 98765 43212
- **Role:** ADMIN

---

## Pujari Profile Details (for pujari@demo.com)

**Profile:**
- **Experience:** 15 years
- **Education:** Shastri, Varanasi
- **Languages:** Hindi, English, Sanskrit
- **Sects:** Smarta, Shaiva
- **Location:** Andheri West, Mumbai
- **Trust Score:** 96
- **Available Now:** Yes (Blitz Mode)

**Certificates:**
1. Shastri (Vedic Studies) - Banaras Hindu University (2008)
2. Karmakanda Certification - All India Vedic Academy (2010)
3. Jyotish Praveena - Bharatiya Vidya Bhavan (2012)
4. Background Verification - PujaQuick Trust & Safety (2024)
5. Police Clearance Certificate - Mumbai Police (2024)

**Specialties:**
- Ganesh Puja (₹2,100, 1.5 hrs) - Popular
- Satyanarayan Katha (₹4,200, 3 hrs) - Popular
- Griha Pravesh (₹5,500, 3 hrs) - Popular
- Navagraha Shanti (₹6,500, 3 hrs) - Popular
- Rudrabhishek (₹5,100, 2.5 hrs)
- Mundan Ceremony (₹3,100, 1.5 hrs)
- Namkaran Sanskar (₹2,800, 1.5 hrs)
- Vastu Shanti (₹4,500, 2.5 hrs)

**Availability (Next 7 Days):**
- Dec 15: 09:00 AM, 11:00 AM, 04:00 PM, 06:00 PM
- Dec 16: 10:00 AM, 02:00 PM, 05:00 PM
- Dec 17: 09:30 AM, 12:00 PM, 04:30 PM
- Dec 18: 08:00 AM, 11:00 AM, 03:00 PM, 06:30 PM
- Dec 19: 10:00 AM, 01:00 PM, 05:00 PM
- Dec 20: 09:00 AM, 11:30 AM, 04:00 PM

**Reviews:**
1. **Priya Sharma** - Ganesh Puja (5★) - "Booked a Ganesh Puja for my son's birthday at 6 PM, and Pujari ji arrived by 8:30 PM with all samagri! The ceremony was beautiful, and he explained every mantra's meaning. The Blitz mode is truly magical."
2. **Dr. Venkatesh Iyer** - Griha Pravesh (5★) - "Moved into our new home and needed a Griha Pravesh urgently. PujaQuick delivered a verified Pujari within 2.5 hours! He brought all materials, performed the Vastu Puja beautifully, and even blessed our home office. Exceptional service."
3. **Meera Krishnan** - Navagraha Shanti (5★) - "Was skeptical about booking online, but the Trust Score system gave me confidence. My Pujari had 4.9 rating with 200+ reviews. He performed Navagraha Shanti for my father's health — the dedication was palpable. Highly recommend."

---

## Login Instructions

1. Go to `http://localhost:3001/auth/login`
2. Use any of the demo accounts above
3. For Phone/OTP login: Enter phone number and click "Send OTP", then enter the OTP (use "123456" for demo)
4. For Email/Password login: Use email and password "demo123"

---

## Testing Checklist

### Customer Flow
- [ ] Sign in as customer@demo.com / demo123
- [ ] Browse services on /services
- [ ] View service details on /services/ganesh-puja
- [ ] Search for pujaris on /search
- [ ] View pujari profile on /pujari/1
- [ ] Book a ceremony (Blitz mode and Scheduled)
- [ ] Complete booking flow
- [ ] View dashboard on /dashboard/customer

### Pujari Flow
- [ ] Sign in as pujari@demo.com / demo123
- [ ] View dashboard on /dashboard/pujari
- [ ] Manage availability
- [ ] View earnings
- [ ] Respond to booking requests

### Admin Flow
- [ ] Sign in as admin@demo.com / demo123
- [ ] View admin panel on /admin
- [ ] Manage users/pujaris
- [ ] View analytics