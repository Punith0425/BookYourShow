# Table Design - Movie Ticket Booking Application

```mermaid
erDiagram
    USERS {
        bigint id PK "Primary Key"
        varchar name "User Full Name"
        varchar email UK "Unique Email Address"
        varchar password "Encrypted Password"
        varchar phone "Phone Number"
        enum role "USER or ADMIN"
        varchar avatar "Profile Picture URL"
        timestamp created_at "Account Creation Time"
        timestamp updated_at "Last Update Time"
    }
    
    MOVIES {
        bigint id PK "Primary Key"
        varchar title "Movie Title"
        varchar name "Movie Name (Alternative)"
        text description "Movie Description"
        varchar genre "Movie Genre"
        varchar duration "Movie Duration"
        varchar language "Movie Language"
        varchar director "Director Name"
        text cast "Cast Information"
        varchar image "Movie Poster URL"
        decimal rating "IMDB Rating"
        date release_date "Release Date"
        enum status "AVAILABLE or COMING_SOON"
        timestamp created_at "Movie Addition Time"
        timestamp updated_at "Last Update Time"
    }
    
    THEATERS {
        bigint id PK "Primary Key"
        varchar name "Theater Name"
        varchar location "Theater Location"
        varchar address "Full Address"
        int capacity "Total Seating Capacity"
        text facilities "Available Facilities"
        varchar contact_phone "Contact Number"
        varchar contact_email "Contact Email"
        timestamp created_at "Theater Addition Time"
        timestamp updated_at "Last Update Time"
    }
    
    SHOWTIMES {
        bigint id PK "Primary Key"
        bigint movie_id FK "Reference to Movies"
        bigint theater_id FK "Reference to Theaters"
        date show_date "Show Date"
        time show_time "Show Time"
        decimal price "Ticket Price"
        int available_seats "Available Seats Count"
        int total_seats "Total Seats Count"
        enum status "ACTIVE or INACTIVE"
        timestamp created_at "Showtime Creation Time"
        timestamp updated_at "Last Update Time"
    }
    
    BOOKINGS {
        bigint id PK "Primary Key"
        bigint user_id FK "Reference to Users"
        bigint showtime_id FK "Reference to Showtimes"
        bigint movie_id FK "Reference to Movies"
        bigint theater_id FK "Reference to Theaters"
        timestamp booking_date "Booking Date and Time"
        decimal total_amount "Total Booking Amount"
        decimal amount "Individual Ticket Amount"
        int number_of_seats "Number of Seats Booked"
        enum status "CONFIRMED, CANCELLED, PENDING"
        varchar booking_reference "Unique Booking Reference"
        timestamp created_at "Booking Creation Time"
        timestamp updated_at "Last Update Time"
    }
    
    PAYMENTS {
        bigint id PK "Primary Key"
        bigint booking_id FK "Reference to Bookings"
        decimal amount "Payment Amount"
        varchar payment_method "Payment Method Used"
        varchar transaction_id "Payment Gateway Transaction ID"
        varchar payment_status "Payment Status"
        varchar gateway_response "Gateway Response Data"
        timestamp payment_date "Payment Date and Time"
        timestamp created_at "Payment Record Time"
        timestamp updated_at "Last Update Time"
    }
    
    BOOKING_SEATS {
        bigint booking_id FK "Reference to Bookings"
        varchar seat_number "Seat Number (e.g., A1, B2)"
        enum seat_type "REGULAR, PREMIUM, VIP"
        decimal seat_price "Individual Seat Price"
        timestamp created_at "Seat Assignment Time"
    }
    
    USER_PROFILES {
        bigint user_id FK "Reference to Users"
        date date_of_birth "User Date of Birth"
        varchar gender "User Gender"
        varchar address "User Address"
        varchar city "User City"
        varchar state "User State"
        varchar country "User Country"
        varchar preferences "User Preferences JSON"
        timestamp created_at "Profile Creation Time"
        timestamp updated_at "Last Update Time"
    }
    
    MOVIE_REVIEWS {
        bigint id PK "Primary Key"
        bigint user_id FK "Reference to Users"
        bigint movie_id FK "Reference to Movies"
        int rating "User Rating (1-5)"
        text review_text "Review Content"
        enum status "APPROVED, PENDING, REJECTED"
        timestamp created_at "Review Creation Time"
        timestamp updated_at "Last Update Time"
    }
    
    NOTIFICATIONS {
        bigint id PK "Primary Key"
        bigint user_id FK "Reference to Users"
        varchar type "NOTIFICATION_TYPE"
        varchar title "Notification Title"
        text message "Notification Message"
        enum status "READ, UNREAD"
        timestamp sent_at "Notification Send Time"
        timestamp read_at "Notification Read Time"
        timestamp created_at "Notification Creation Time"
    }
    
    SYSTEM_LOGS {
        bigint id PK "Primary Key"
        varchar log_level "LOG_LEVEL"
        varchar module "System Module"
        varchar action "Action Performed"
        text details "Log Details JSON"
        varchar user_id "User ID (if applicable)"
        varchar ip_address "User IP Address"
        timestamp created_at "Log Creation Time"
    }
    
    %% Relationships
    USERS ||--o{ BOOKINGS : "makes"
    USERS ||--o| USER_PROFILES : "has"
    USERS ||--o{ MOVIE_REVIEWS : "writes"
    USERS ||--o{ NOTIFICATIONS : "receives"
    
    MOVIES ||--o{ SHOWTIMES : "has"
    MOVIES ||--o{ BOOKINGS : "booked_for"
    MOVIES ||--o{ MOVIE_REVIEWS : "reviewed_in"
    
    THEATERS ||--o{ SHOWTIMES : "hosts"
    THEATERS ||--o{ BOOKINGS : "theater_for"
    
    SHOWTIMES ||--o{ BOOKINGS : "booked_for"
    
    BOOKINGS ||--|| PAYMENTS : "has"
    BOOKINGS ||--o{ BOOKING_SEATS : "contains"
    
    USERS ||--o{ SYSTEM_LOGS : "generates"
```

# Database Schema Details

```mermaid
graph TB
    subgraph "CORE TABLES"
        T1[USERS<br/>- User accounts<br/>- Authentication<br/>- Role management]
        T2[MOVIES<br/>- Movie information<br/>- Metadata<br/>- Status tracking]
        T3[THEATERS<br/>- Theater locations<br/>- Capacity<br/>- Facilities]
        T4[SHOWTIMES<br/>- Movie schedules<br/>- Pricing<br/>- Availability]
        T5[BOOKINGS<br/>- Booking records<br/>- Seat allocation<br/>- Status tracking]
        T6[PAYMENTS<br/>- Payment transactions<br/>- Gateway integration<br/>- Status tracking]
    end
    
    subgraph "SUPPORTING TABLES"
        T7[BOOKING_SEATS<br/>- Seat allocation<br/>- Seat types<br/>- Pricing]
        T8[USER_PROFILES<br/>- Extended user info<br/>- Preferences<br/>- Demographics]
        T9[MOVIE_REVIEWS<br/>- User reviews<br/>- Ratings<br/>- Moderation]
        T10[NOTIFICATIONS<br/>- System notifications<br/>- Email/SMS<br/>- Status tracking]
        T11[SYSTEM_LOGS<br/>- Audit logs<br/>- Error tracking<br/>- Performance]
    end
    
    subgraph "RELATIONSHIPS"
        R1[One-to-Many<br/>User → Bookings]
        R2[One-to-Many<br/>Movie → Showtimes]
        R3[One-to-Many<br/>Theater → Showtimes]
        R4[One-to-Many<br/>Showtime → Bookings]
        R5[One-to-One<br/>Booking → Payment]
        R6[One-to-Many<br/>Booking → Booking_Seats]
        R7[One-to-One<br/>User → User_Profile]
        R8[One-to-Many<br/>User → Reviews]
        R9[One-to-Many<br/>User → Notifications]
    end
    
    T1 --> R1
    T2 --> R2
    T3 --> R3
    T4 --> R4
    T5 --> R5
    T5 --> R6
    T1 --> R7
    T1 --> R8
    T1 --> R9
```

# Index Design

```mermaid
graph TB
    subgraph "PRIMARY INDEXES"
        I1[USERS.id<br/>Primary Key Index]
        I2[MOVIES.id<br/>Primary Key Index]
        I3[THEATERS.id<br/>Primary Key Index]
        I4[SHOWTIMES.id<br/>Primary Key Index]
        I5[BOOKINGS.id<br/>Primary Key Index]
        I6[PAYMENTS.id<br/>Primary Key Index]
    end
    
    subgraph "UNIQUE INDEXES"
        U1[USERS.email<br/>Unique Email Index]
        U2[BOOKINGS.booking_reference<br/>Unique Booking Reference]
        U3[PAYMENTS.transaction_id<br/>Unique Transaction ID]
    end
    
    subgraph "FOREIGN KEY INDEXES"
        F1[BOOKINGS.user_id<br/>Foreign Key Index]
        F2[BOOKINGS.showtime_id<br/>Foreign Key Index]
        F3[BOOKINGS.movie_id<br/>Foreign Key Index]
        F4[BOOKINGS.theater_id<br/>Foreign Key Index]
        F5[SHOWTIMES.movie_id<br/>Foreign Key Index]
        F6[SHOWTIMES.theater_id<br/>Foreign Key Index]
        F7[PAYMENTS.booking_id<br/>Foreign Key Index]
    end
    
    subgraph "COMPOSITE INDEXES"
        C1[SHOWTIMES.movie_id + show_date<br/>Movie Showtime Lookup]
        C2[BOOKINGS.user_id + booking_date<br/>User Booking History]
        C3[BOOKINGS.status + created_at<br/>Booking Status Tracking]
        C4[MOVIES.status + release_date<br/>Movie Availability]
    end
    
    subgraph "FULL-TEXT INDEXES"
        FT1[MOVIES.title + description<br/>Movie Search]
        FT2[MOVIE_REVIEWS.review_text<br/>Review Search]
    end
```

# Data Types and Constraints

```mermaid
graph TB
    subgraph "DATA TYPES"
        DT1[BIGINT<br/>- Primary Keys<br/>- Foreign Keys<br/>- Large Numbers]
        DT2[VARCHAR<br/>- Names, Emails<br/>- Short Text Fields<br/>- Codes]
        DT3[TEXT<br/>- Descriptions<br/>- Long Text Content<br/>- JSON Data]
        DT4[DECIMAL<br/>- Prices, Ratings<br/>- Precise Numbers<br/>- Currency]
        DT5[DATE/TIME<br/>- Dates, Times<br/>- Timestamps<br/>- Scheduling]
        DT6[ENUM<br/>- Status Fields<br/>- Categories<br/>- Fixed Values]
    end
    
    subgraph "CONSTRAINTS"
        C1[NOT NULL<br/>- Required Fields<br/>- Critical Data<br/>- Mandatory Values]
        C2[UNIQUE<br/>- Email Addresses<br/>- Reference Numbers<br/>- Transaction IDs]
        C3[CHECK<br/>- Value Ranges<br/>- Format Validation<br/>- Business Rules]
        C4[DEFAULT<br/>- Default Values<br/>- System Values<br/>- Initial States]
        C5[FOREIGN KEY<br/>- Referential Integrity<br/>- Data Consistency<br/>- Relationships]
    end
    
    subgraph "VALIDATION RULES"
        V1[Email Format<br/>- Valid Email Pattern<br/>- Domain Validation<br/>- Uniqueness Check]
        V2[Phone Format<br/>- Phone Number Pattern<br/>- Country Code<br/>- Length Validation]
        V3[Password Strength<br/>- Minimum Length<br/>- Character Requirements<br/>- Encryption]
        V4[Date Validation<br/>- Future Dates<br/>- Business Logic<br/>- Range Checks]
        V5[Amount Validation<br/>- Positive Values<br/>- Decimal Precision<br/>- Currency Format]
    end
```

## Table Descriptions

### Core Tables

#### USERS Table
- **Purpose**: Stores user account information and authentication data
- **Key Fields**: id (PK), email (UK), password, role
- **Relationships**: One-to-many with BOOKINGS, One-to-one with USER_PROFILES
- **Indexes**: Primary key on id, unique index on email

#### MOVIES Table
- **Purpose**: Contains movie information, metadata, and status
- **Key Fields**: id (PK), title, genre, status, release_date
- **Relationships**: One-to-many with SHOWTIMES and BOOKINGS
- **Indexes**: Primary key on id, composite index on status + release_date

#### THEATERS Table
- **Purpose**: Stores theater location and facility information
- **Key Fields**: id (PK), name, location, capacity
- **Relationships**: One-to-many with SHOWTIMES and BOOKINGS
- **Indexes**: Primary key on id, index on location

#### SHOWTIMES Table
- **Purpose**: Links movies to theaters with specific dates, times, and pricing
- **Key Fields**: id (PK), movie_id (FK), theater_id (FK), show_date, show_time, price
- **Relationships**: Many-to-one with MOVIES and THEATERS, One-to-many with BOOKINGS
- **Indexes**: Primary key on id, composite index on movie_id + show_date

#### BOOKINGS Table
- **Purpose**: Records user bookings with seat allocation and payment references
- **Key Fields**: id (PK), user_id (FK), showtime_id (FK), booking_date, total_amount, status
- **Relationships**: Many-to-one with USERS, SHOWTIMES, MOVIES, THEATERS; One-to-one with PAYMENTS
- **Indexes**: Primary key on id, foreign key indexes, composite index on user_id + booking_date

#### PAYMENTS Table
- **Purpose**: Stores payment transaction details and gateway responses
- **Key Fields**: id (PK), booking_id (FK), amount, payment_method, transaction_id
- **Relationships**: One-to-one with BOOKINGS
- **Indexes**: Primary key on id, unique index on transaction_id

### Supporting Tables

#### BOOKING_SEATS Table
- **Purpose**: Junction table for booking and seat number relationships
- **Key Fields**: booking_id (FK), seat_number, seat_type, seat_price
- **Relationships**: Many-to-one with BOOKINGS
- **Indexes**: Composite primary key on booking_id + seat_number

#### USER_PROFILES Table
- **Purpose**: Extended user information and preferences
- **Key Fields**: user_id (FK), date_of_birth, address, preferences
- **Relationships**: One-to-one with USERS
- **Indexes**: Primary key on user_id

#### MOVIE_REVIEWS Table
- **Purpose**: User reviews and ratings for movies
- **Key Fields**: id (PK), user_id (FK), movie_id (FK), rating, review_text
- **Relationships**: Many-to-one with USERS and MOVIES
- **Indexes**: Primary key on id, foreign key indexes

#### NOTIFICATIONS Table
- **Purpose**: System notifications sent to users
- **Key Fields**: id (PK), user_id (FK), type, title, message, status
- **Relationships**: Many-to-one with USERS
- **Indexes**: Primary key on id, index on user_id + status

#### SYSTEM_LOGS Table
- **Purpose**: Audit logs and system activity tracking
- **Key Fields**: id (PK), log_level, module, action, details
- **Relationships**: None (standalone logging table)
- **Indexes**: Primary key on id, index on created_at



