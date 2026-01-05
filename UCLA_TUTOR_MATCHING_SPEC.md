# UCLA Tutor-Student Matching Platform - Product Specification

## Executive Summary

A web application designed to connect UCLA students with qualified tutors through an efficient matching system, featuring transparent ratings (similar to Rate My Professor) and replacing the fragmented Craigslist-based tutor discovery experience.

**Key Design Principles:**
- Low-friction browsing without account requirement
- Fast tutor onboarding to build critical mass
- Transparent ratings and reviews
- Seamless matching experience

---

## 1. User Roles & Personas

### 1.1 Tutees (Students Seeking Help)
- **Primary Goal:** Find qualified, affordable tutors for specific subjects
- **Pain Points:**
  - Difficulty vetting tutors on Craigslist
  - No rating system for quality assurance
  - Scattered information across multiple platforms
- **Account Requirement:** Optional until interaction (messaging, rating)

### 1.2 Tutors
- **Primary Goal:** Connect with students, build reputation, secure consistent work
- **Pain Points:**
  - Low visibility on Craigslist
  - No way to build verifiable reputation
  - Manual coordination and vetting process
- **Account Requirement:** Mandatory with UCLA verification

### 1.3 Platform Admins
- **Role:** Verify tutor credentials, moderate content, handle disputes

---

## 2. Matching Models Analysis

### Model A: Open Marketplace (RECOMMENDED for MVP)
**Description:** Tutors create profiles; students browse and filter based on criteria

**Pros:**
- ✅ Fastest tutor onboarding (create profile → go live)
- ✅ No complex algorithm needed initially
- ✅ Students maintain full control over selection
- ✅ Familiar pattern (like Craigslist but organized)
- ✅ Can layer intelligent features later

**Cons:**
- Choice overload for students
- May favor tutors with better marketing skills

**Time to First Match:** ~1 week (assuming 10-20 tutors onboarded)

**Tutor Onboarding Friction:** LOW
- Simple profile creation form
- UCLA email verification
- Optional document upload (transcript, ID)
- Instant visibility after approval

---

### Model B: Algorithmic Matching
**Description:** Students submit requests; algorithm matches based on subject, availability, ratings, price

**Pros:**
- Personalized matches
- Reduces decision fatigue
- Can optimize for student success

**Cons:**
- ❌ Requires significant tutor pool before effective
- ❌ Complex algorithm development time
- ❌ Students may not trust "black box" matching
- ❌ Longer time to value

**Time to First Match:** 3-4 weeks (need 50+ tutors for effective matching)

**Tutor Onboarding Friction:** MEDIUM
- Detailed questionnaires for algorithm
- Availability scheduling complexity
- May discourage early adopters

---

### Model C: Hybrid (Browse + Smart Recommendations)
**Description:** Open marketplace with AI-powered recommendations based on browsing/interaction history

**Pros:**
- Best of both worlds
- Gradual feature rollout
- Data-driven improvement

**Cons:**
- More complex initial build
- Requires analytics infrastructure

**Recommendation:** Start with Model A, evolve to Model C

---

## 3. Recommended MVP Approach: Open Marketplace

### 3.1 Why This Model Wins for Quick Launch

1. **Network Effects Activate Faster**
   - Even 5 tutors create value for students
   - Immediate utility without critical mass

2. **Tutor Incentive Alignment**
   - Profile goes live immediately after verification
   - Control over pricing and positioning
   - Direct path to student contact

3. **Technical Simplicity**
   - Standard CRUD operations
   - Search/filter functionality
   - No ML/AI infrastructure needed

4. **User Familiarity**
   - Pattern similar to Airbnb, Upwork, Thumbtack
   - Low learning curve

---

## 4. Core Features Specification

### 4.1 For Tutees (No Account Required for Browsing)

#### Browse & Discover
```
FEATURE: Anonymous Tutor Discovery
- Search by subject, course code (e.g., "Math 31A", "CS 32")
- Filter by:
  * Price range ($/hour)
  * Availability (days/times)
  * Rating (stars)
  * Experience level (undergraduate, graduate, professional)
  * Teaching location (in-person, remote, both)
- Sort by: Rating, Price (low-high), Response Rate
- View full tutor profiles without login
```

#### Tutor Profile View (Public)
```
DISPLAYED INFORMATION:
- Profile photo
- First name + Last initial
- Major/Department
- Year/Status (e.g., "4th Year Mathematics", "PhD Economics")
- Subjects taught (with proficiency tags)
- Hourly rate
- Overall rating (★★★★☆ 4.8/5)
- Number of students taught
- Response time (avg)
- Availability calendar (weekly grid view)
- Bio/Teaching philosophy (500 char max)
- Reviews (most recent 10, paginated)
  * Star rating
  * Course code
  * Review text
  * Date posted
  * Verified badge (if student took class)
```

#### Contact Tutor (Account Required)
```
TRIGGER: Click "Contact Tutor" or "Book Session"
ACTION:
1. Prompt: "Sign in with UCLA email to contact tutors"
2. Quick OAuth flow (Google SSO with @ucla.edu verification)
3. Return to tutor profile → Send message
```

---

### 4.2 For Tutors (Account Required)

#### Onboarding Flow
```
STEP 1: Email Verification
- Sign up with @ucla.edu email
- Verify via email link

STEP 2: Profile Creation (15 min)
- Upload profile photo
- Select role: Current Student | Graduate Student | Alumni | TA/Professor
- Major/Department
- Year/graduation year
- Bio (500 char)
- Upload verification docs:
  * Student ID (for current students)
  * Unofficial transcript (optional, adds "Verified" badge)

STEP 3: Subject Selection
- Search and add subjects/courses
- For each subject:
  * Proficiency level (Took class | TA'd | Expert)
  * Grade received (optional, shows as badge)
  * Years of tutoring experience

STEP 4: Logistics
- Hourly rate ($15-150/hr, with market guidance)
- Availability builder (weekly recurring schedule)
- Preferred teaching mode: In-person | Remote | Both
- If in-person: Preferred locations (Library, Coffee shops, etc.)

STEP 5: Review & Submit
- Admin review (24-48 hour turnaround)
- Email notification when approved
```

#### Tutor Dashboard
```
SECTIONS:
1. Messages (inbox for student inquiries)
2. Booking Requests (if calendar booking enabled)
3. My Profile (edit, preview as students see it)
4. Reviews (view all ratings, respond to reviews)
5. Analytics:
   - Profile views (last 30 days)
   - Message response rate
   - Completed sessions
   - Earnings (optional integration)
```

---

### 4.3 Rating & Review System

#### When Students Can Rate
```
REQUIREMENT: Must have account + have messaged tutor
(Future: Track confirmed sessions for "Verified" badge)

RATING FORM:
- Overall Star Rating (1-5 stars, required)
- Course/Subject (dropdown, required)
- Review Text (50-500 characters, optional)
- Anonymous option (name hidden, but "Verified Student" shown)
- Tags (optional): Helpful, Patient, Clear Explanations, Flexible, Prepared

MODERATION:
- No profanity filter
- Flagging system for inappropriate reviews
- Tutors can report reviews (admin investigates)
```

#### Rating Display Logic
```
TUTOR PROFILE SHOWS:
- Overall average rating (all-time)
- Total number of reviews
- Rating breakdown by subject
- Recent reviews (last 10)

SEARCH/FILTER:
- Minimum rating filter (e.g., "4+ stars only")
- Sort by highest rated
```

---

## 5. User Flows

### 5.1 Tutee Flow (First-Time Visitor)

```
SCENARIO: Freshman needs help with Math 31A

1. Land on homepage
   ↓
2. See search bar: "Find a tutor for..."
   → Type "Math 31A"
   ↓
3. Results page shows 15 tutors
   - Filter by price < $40/hr
   - Sort by highest rated
   ↓
4. Click tutor profile
   - Read reviews: "Super helpful for midterm prep!"
   - Check availability: Open Thursday 3-5pm
   ↓
5. Click "Contact Tutor"
   → PROMPT: Sign in with UCLA email
   ↓
6. Quick Google OAuth (30 sec)
   ↓
7. Return to tutor profile
   → Message box appears
   → Send: "Hi! I need help preparing for my midterm next week. Are you available Thursday at 3pm?"
   ↓
8. Wait for tutor response (email notification)
   ↓
9. After session, get email: "How was your session with [Tutor]?"
   → Click to rate (optional)
```

**Time to First Contact:** ~3 minutes
**Account Required:** Only at step 5

---

### 5.2 Tutor Flow (First-Time User)

```
SCENARIO: Junior Economics major wants to earn money tutoring

1. Hear about platform from friend
   ↓
2. Navigate to site → Click "Become a Tutor"
   ↓
3. Sign up with @ucla.edu email
   → Verify email (click link)
   ↓
4. Complete profile form (15 min)
   - Upload photo
   - Add bio
   - Select subjects: Econ 11, Econ 101, Math 31A, Math 31B
   - Set rate: $35/hr
   - Set availability: Mon/Wed 4-7pm, Sat 10am-4pm
   ↓
5. Submit for review
   → "Your profile is under review. You'll hear from us within 48 hours."
   ↓
6. [24 hours later] Email: "You're approved! Your profile is now live."
   ↓
7. Log in to dashboard
   - No messages yet
   - Profile views: 0
   ↓
8. [3 days later] Email notification: "You have a new message!"
   - Student asking about availability
   ↓
9. Respond via platform
   - Exchange messages
   - Move to text/email for coordination (or use integrated booking)
   ↓
10. After session, student rates 5 stars
    - Rating appears on profile
    - Builds reputation for future students
```

**Time to Go Live:** 24-48 hours (pending admin approval)
**Time to First Student:** Variable (depends on demand, search ranking)

---

## 6. Technical Architecture

### 6.1 Tech Stack Recommendation

```
FRONTEND:
- React + TypeScript
- Tailwind CSS for styling
- React Router for navigation
- Tanstack Query for data fetching

BACKEND:
- Node.js + Express (or Next.js API routes for full-stack simplicity)
- PostgreSQL database (structured data, complex queries)
- Supabase for auth + database (fast setup, built-in auth with Row Level Security)

HOSTING:
- Vercel (frontend + API routes)
- Supabase (database + auth + storage)

THIRD-PARTY:
- Google OAuth for UCLA email verification
- SendGrid for transactional emails
- Cloudinary for image uploads (profile photos)
- (Optional) Cal.com API for calendar booking
```

### 6.2 Database Schema

```sql
-- USERS TABLE
users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  role ENUM('tutee', 'tutor', 'admin'),
  created_at TIMESTAMP,
  last_login TIMESTAMP
)

-- TUTOR PROFILES
tutor_profiles (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  first_name VARCHAR(100),
  last_name VARCHAR(100),
  profile_photo_url TEXT,
  major VARCHAR(200),
  year_status VARCHAR(100), -- "4th Year", "PhD Student"
  bio TEXT,
  hourly_rate DECIMAL(6,2),
  response_time_hours DECIMAL(5,2), -- avg calculated
  total_students_taught INTEGER DEFAULT 0,
  teaching_mode ENUM('in_person', 'remote', 'both'),
  verification_status ENUM('pending', 'approved', 'rejected'),
  verified_transcript BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP,
  updated_at TIMESTAMP
)

-- SUBJECTS/COURSES
subjects (
  id UUID PRIMARY KEY,
  code VARCHAR(20), -- "MATH 31A"
  title VARCHAR(200), -- "Differential and Integral Calculus"
  department VARCHAR(100)
)

-- TUTOR-SUBJECT MAPPING
tutor_subjects (
  id UUID PRIMARY KEY,
  tutor_id UUID REFERENCES tutor_profiles(id),
  subject_id UUID REFERENCES subjects(id),
  proficiency ENUM('took_class', 'ta', 'expert'),
  grade_received VARCHAR(2), -- "A+", "A", etc.
  years_experience INTEGER
)

-- AVAILABILITY
tutor_availability (
  id UUID PRIMARY KEY,
  tutor_id UUID REFERENCES tutor_profiles(id),
  day_of_week INTEGER, -- 0-6 (Sunday-Saturday)
  start_time TIME,
  end_time TIME
)

-- REVIEWS/RATINGS
reviews (
  id UUID PRIMARY KEY,
  tutor_id UUID REFERENCES tutor_profiles(id),
  student_id UUID REFERENCES users(id),
  subject_id UUID REFERENCES subjects(id),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  review_text TEXT,
  is_anonymous BOOLEAN DEFAULT FALSE,
  is_verified BOOLEAN DEFAULT FALSE, -- future: verified session
  flagged BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP
)

-- REVIEW TAGS
review_tags (
  id UUID PRIMARY KEY,
  review_id UUID REFERENCES reviews(id),
  tag VARCHAR(50) -- "helpful", "patient", "clear"
)

-- MESSAGES
messages (
  id UUID PRIMARY KEY,
  sender_id UUID REFERENCES users(id),
  recipient_id UUID REFERENCES users(id),
  tutor_id UUID REFERENCES tutor_profiles(id),
  subject TEXT,
  body TEXT,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP
)

-- CONVERSATION THREADS
conversations (
  id UUID PRIMARY KEY,
  tutee_id UUID REFERENCES users(id),
  tutor_id UUID REFERENCES users(id),
  last_message_at TIMESTAMP,
  created_at TIMESTAMP
)
```

### 6.3 API Endpoints

```
PUBLIC (No Auth Required):
GET  /api/tutors                    # Search/filter tutors
GET  /api/tutors/:id                # Get tutor profile + reviews
GET  /api/subjects                  # List all subjects/courses
GET  /api/subjects/:id/tutors       # Tutors for specific subject

AUTHENTICATED (Tutee):
POST /api/auth/signup               # Create account with UCLA email
POST /api/messages                  # Send message to tutor
POST /api/reviews                   # Leave review for tutor
GET  /api/conversations             # Get my conversations
PUT  /api/reviews/:id/flag          # Flag inappropriate review

AUTHENTICATED (Tutor):
POST /api/tutors/profile            # Create tutor profile
PUT  /api/tutors/profile            # Update profile
GET  /api/tutors/dashboard          # Dashboard stats
GET  /api/messages/inbox            # Incoming messages
POST /api/messages/reply            # Reply to student

ADMIN:
GET  /api/admin/pending-tutors      # Tutors awaiting approval
PUT  /api/admin/tutors/:id/approve  # Approve tutor
PUT  /api/admin/tutors/:id/reject   # Reject tutor
GET  /api/admin/flagged-reviews     # Reviews flagged for moderation
```

---

## 7. UI/UX Considerations

### 7.1 Homepage Design

```
HEADER:
[UCLA Tutors Logo] [Find Tutors] [Become a Tutor] [Sign In]

HERO SECTION:
"Find Your Perfect UCLA Tutor"
[Search bar: "Search by course or subject..."]
[Popular searches: Math 31A | Econ 11 | CS 32 | Chem 14A]

TRUST INDICATORS:
"✓ All tutors verified with UCLA email"
"✓ Transparent ratings from real students"
"✓ No account needed to browse"

FEATURED TUTORS (Carousel):
[Top-rated tutors with photos, ratings, subjects]

HOW IT WORKS:
1. Browse tutors (no signup)
2. Find your match
3. Sign in to connect
4. Rate your experience
```

### 7.2 Search Results Page

```
LEFT SIDEBAR (Filters):
☐ Subjects (checkboxes, searchable)
☐ Price Range (slider $15-$150)
☐ Rating (4+ stars, 4.5+ stars, etc.)
☐ Availability (Mon, Tue, Wed...)
☐ Teaching Mode (In-person, Remote)
☐ Tutor Type (Undergrad, Grad, Alumni)

MAIN CONTENT:
[Sort by: Highest Rated | Price Low-High | Most Reviews]

TUTOR CARD (Grid View):
┌─────────────────────────────┐
│ [Photo]  Name • ★★★★★ 4.9   │
│         4th Year Math       │
│         Math 31A, 31B, 32A  │
│         $35/hr              │
│         [Contact] button    │
└─────────────────────────────┘

RESULTS COUNT: "Showing 24 tutors for 'Math 31A'"
```

### 7.3 Tutor Profile Page

```
TOP SECTION:
┌──────────────────────────────────────────────┐
│  [Large Photo]    Name                       │
│                   ★★★★★ 4.9 (47 reviews)     │
│                   4th Year - Mathematics     │
│                   Response time: ~2 hours    │
│                   Students taught: 28        │
│                                              │
│                   [$35/hr] [Contact Tutor]   │
└──────────────────────────────────────────────┘

BIO:
"I'm passionate about making math accessible..."

SUBJECTS TAUGHT:
• Math 31A (Grade: A, 2 years experience) ⭐ Verified
• Math 31B (Grade: A+, 2 years experience)
• Math 32A (TA'd this course)

AVAILABILITY:
[Weekly calendar grid showing available blocks]

REVIEWS (47):
┌─────────────────────────────────────────────┐
│ ★★★★★ 5.0 • Math 31A • 2 weeks ago         │
│ "Helped me go from a C to an A on my final!│
│  Super patient and great at explaining."    │
│  - Sarah M. (Verified Student)              │
│  Tags: [Helpful] [Patient] [Clear]          │
└─────────────────────────────────────────────┘

[Load more reviews...]
```

### 7.4 Mobile Considerations

- Responsive design (mobile-first)
- Sticky "Contact Tutor" button on profile pages
- Swipeable tutor cards
- Simplified filters (collapsible)
- Click-to-call functionality (if tutor shares phone)

---

## 8. Growth & Marketing Strategy

### 8.1 Initial Tutor Recruitment (Goal: 50 tutors in 4 weeks)

**Week 1-2: Alpha Launch**
- Direct outreach to known tutors (existing Craigslist posters)
- Flyers in high-traffic areas: Powell Library, Ackerman Union
- Posts in UCLA Facebook groups, Reddit (r/ucla)
- Incentive: "Early adopters get featured placement for 3 months"

**Week 3-4: Beta Launch**
- Email campaign to departmental student orgs (Math Club, Econ Society, etc.)
- Ambassadors: Pay 5 students $100 to recruit 10 tutors each
- Guarantee: "We'll waive our platform fee for your first 5 students"

### 8.2 Student Acquisition

**Organic:**
- SEO optimization for "[Course Code] tutor UCLA"
- Reddit/Discord presence (r/ucla, course-specific servers)
- Word of mouth from satisfied students

**Paid (if budget allows):**
- Facebook/Instagram ads targeting UCLA students
- Google Ads for high-intent searches

---

## 9. Monetization Models (Future)

### Option A: Commission-Based
- Take 10-15% of first session fee
- Free for tutors until first booking
- Aligns incentives (we only make money when tutors do)

### Option B: Subscription
- Free tier: Limited to 3 messages/month
- Premium ($9.99/month): Unlimited messages, priority placement
- Pro ($29.99/month for tutors): Analytics, custom availability, no commission

### Option C: Freemium Hybrid
- Free for students (always)
- Free for tutors (up to 5 students)
- $19/month for tutors (unlimited students, featured placement)

**Recommendation:** Start 100% free to build network effects, introduce Option C after 500+ tutors onboarded

---

## 10. Success Metrics

### MVP Success Criteria (3 months)
- ✅ 50+ active tutor profiles
- ✅ 200+ student accounts created
- ✅ 100+ tutor-student connections made
- ✅ 50+ reviews posted
- ✅ Average tutor rating >4.5 stars

### Engagement Metrics
- **Tutor side:**
  - Profile completion rate >90%
  - Average response time <6 hours
  - % tutors with >1 review: >40%

- **Student side:**
  - Search → Profile click rate: >30%
  - Profile view → Message sent rate: >15%
  - Post-session review rate: >25%

---

## 11. Risk Mitigation

### Safety & Trust
- ✅ All users verified with @ucla.edu email
- ✅ Messaging system keeps users on platform (no immediate phone sharing)
- ✅ Report/block functionality
- ✅ Admin review of flagged content within 24 hours
- ❌ No background checks (not feasible for MVP, consider for scale)

### Quality Control
- ✅ Tutor verification process (student ID, transcript)
- ✅ Rating system provides social proof
- ✅ Remove tutors with <3.0 rating after 10+ reviews
- ✅ Response time tracking (tutors with <24hr avg get highlighted)

### Legal
- ✅ Terms of Service: Platform is intermediary, not employer
- ✅ Liability disclaimer: Transactions are between students and tutors
- ✅ Privacy policy: FERPA compliant for student data
- ✅ DMCA takedown process for profile photos

---

## 12. Technical Implementation Roadmap

### Phase 1: MVP (Weeks 1-4)
**Goal:** Functional marketplace with core features

**Week 1:**
- [ ] Database schema setup (Supabase)
- [ ] Auth flow (Google OAuth with @ucla.edu restriction)
- [ ] Basic UI components (design system)

**Week 2:**
- [ ] Tutor profile creation flow
- [ ] Admin approval dashboard
- [ ] Public tutor listing page

**Week 3:**
- [ ] Search & filter functionality
- [ ] Messaging system (basic inbox)
- [ ] Tutor profile public view

**Week 4:**
- [ ] Rating & review system
- [ ] Email notifications (new message, new review)
- [ ] User dashboards (tutee & tutor)
- [ ] Testing & bug fixes

### Phase 2: Refinement (Weeks 5-6)
- [ ] Analytics dashboard for tutors
- [ ] Advanced search (course code autocomplete)
- [ ] Mobile responsive optimization
- [ ] Performance optimization (lazy loading, image compression)

### Phase 3: Growth Features (Weeks 7-8)
- [ ] Featured tutor placements
- [ ] Subject-specific landing pages (SEO)
- [ ] Referral system (invite friends)
- [ ] Tutor availability calendar integration

### Phase 4: Scaling (Month 3+)
- [ ] Payment processing integration (Stripe Connect)
- [ ] Booking system with calendar sync
- [ ] Smart recommendations (basic ML)
- [ ] Mobile app (React Native)

---

## 13. Competitive Analysis

### Current Solutions & Gaps

| Platform | Pros | Cons | Our Advantage |
|----------|------|------|---------------|
| **Craigslist** | Free, large audience | No ratings, no vetting, scams | Trust, ratings, UCLA-specific |
| **Wyzant** | Established, vetted tutors | Expensive (25% fee), not UCLA-focused | Lower fees, campus community |
| **Facebook Groups** | Free, direct contact | Disorganized, no accountability | Structured, persistent reviews |
| **Varsity Tutors** | Professional platform | Very expensive, corporate feel | Peer-to-peer, student rates |
| **Rate My Professor** | Great for ratings | No tutor connection | We combine rating + hiring |

**Key Differentiator:** First platform designed specifically for UCLA with integrated discovery + ratings + connection

---

## 14. Open Questions & Future Considerations

### Moderation & Safety
- Q: How to handle disputes (student claims tutor no-showed)?
- A: Initially: Manual admin review. Future: Deposit/escrow system

### Verification
- Q: Should we verify tutors actually took the courses they claim?
- A: Phase 1: Optional transcript upload (badge). Phase 2: Registrar API integration (if accessible)

### Expansion
- Q: Expand beyond UCLA?
- A: Only after achieving strong network effects at UCLA (>500 tutors). Multi-campus version requires significant architecture changes.

### Equity
- Q: How to ensure affordability for low-income students?
- A: Filter by price, highlight tutors offering sliding scale, future: scholarship fund for hourly credits

---

## 15. Summary & Recommendation

### Recommended Path Forward

**Phase 1: Launch Open Marketplace MVP (4 weeks)**
- Simplest onboarding for tutors (create profile → go live)
- No account needed for browsing
- Account required for messaging & rating
- Manual admin approval for quality control

**Success Criteria for Phase 2:**
- 50+ approved tutor profiles
- 20+ student-tutor connections
- 10+ reviews posted
- Positive feedback from both sides

**Phase 2: Add Intelligence Layer (Weeks 5-8)**
- Recommended tutors based on course history
- Smart filters (e.g., "Tutors who got A+ in this class")
- Calendar booking integration

**Long-term Vision:**
- Become the de facto platform for all UCLA academic support
- Expand to study groups, office hours aggregation
- Potential institutional partnership with UCLA

---

## Appendix A: Sample User Stories

### Student Stories
1. "As a freshman struggling with Math 31A, I want to find a tutor who recently aced the class so I can improve my grade before the final."
2. "As a pre-med student, I want to see ratings from other students before choosing a tutor so I don't waste time/money on bad tutors."
3. "As a busy student, I want to browse tutors during lecture without creating an account so I can quickly see my options."

### Tutor Stories
1. "As a senior with strong grades, I want to easily showcase my qualifications so students trust me over Craigslist competitors."
2. "As a TA, I want to get my profile live immediately so I can start earning money this quarter."
3. "As a tutor, I want students to leave reviews so I can build my reputation and charge higher rates over time."

---

## Appendix B: Wireframe Descriptions

### Homepage
```
┌────────────────────────────────────────────────┐
│  [Logo] UCLA Tutors    [Find] [Become] [Sign In]│
├────────────────────────────────────────────────┤
│                                                 │
│         Find Your Perfect UCLA Tutor            │
│                                                 │
│   ┌─────────────────────────────────────────┐  │
│   │  Search for course or subject...    [🔍]│  │
│   └─────────────────────────────────────────┘  │
│                                                 │
│   Popular: Math 31A | Econ 11 | CS 32          │
│                                                 │
│   ┌───────────────────────────────────────┐    │
│   │ How It Works                          │    │
│   │ 1. Browse  2. Connect  3. Learn       │    │
│   └───────────────────────────────────────┘    │
│                                                 │
│   Featured Tutors                               │
│   [Card] [Card] [Card] [Card] →                │
│                                                 │
└────────────────────────────────────────────────┘
```

### Search Results
```
┌────────────────────────────────────────────────┐
│  Filters                Results (24 tutors)    │
│  ┌─────────┐           Sort: [Highest Rated ▼]│
│  │Subject  │           ┌──────┐ ┌──────┐       │
│  │☑Math    │           │Photo │ │Photo │       │
│  │☐Econ    │           │★★★★★ │ │★★★★☆ │       │
│  │         │           │$35/hr│ │$40/hr│       │
│  │Price    │           └──────┘ └──────┘       │
│  │$15━━●━$150          ┌──────┐ ┌──────┐       │
│  │         │           │      │ │      │       │
│  │Rating   │           └──────┘ └──────┘       │
│  │○ 4+ ★   │                                   │
│  │● 4.5+ ★ │           [Load More]             │
│  └─────────┘                                   │
└────────────────────────────────────────────────┘
```

---

**Document Version:** 1.0
**Last Updated:** 2026-01-05
**Author:** Product Specification for UCLA Tutor Matching Platform
**Status:** Draft for Review
