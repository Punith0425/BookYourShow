# Use Case Diagram - Movie Ticket Booking Application

```mermaid
graph TB
    subgraph "ACTORS"
        U[User/Customer]
        A[Admin/Manager]
        S[System]
        PG[Payment Gateway]
    end
    
    subgraph "USER USE CASES"
        UC1[Register Account]
        UC2[Login to System]
        UC3[Browse Movies]
        UC4[Search Movies]
        UC5[View Movie Details]
        UC6[Select Showtime]
        UC7[Choose Seats]
        UC8[Make Payment]
        UC9[View Booking History]
        UC10[Cancel Booking]
        UC11[Update Profile]
        UC12[Change Password]
        UC13[View Booking Details]
        UC14[Download Ticket]
    end
    
    subgraph "ADMIN USE CASES"
        AC1[Admin Login]
        AC2[View Dashboard]
        AC3[Add New Movie]
        AC4[Edit Movie Details]
        AC5[Delete Movie]
        AC6[Manage Movie Status]
        AC7[Add Theater]
        AC8[Edit Theater Details]
        AC9[Manage Theater Capacity]
        AC10[Add Showtime]
        AC11[Edit Showtime]
        AC12[Delete Showtime]
        AC13[View All Users]
        AC14[Manage User Accounts]
        AC15[View All Bookings]
        AC16[Cancel User Booking]
        AC17[View Payment Reports]
        AC18[Generate Analytics]
        AC19[Export Reports]
        AC20[Manage System Settings]
    end
    
    subgraph "SYSTEM USE CASES"
        SC1[Send Email Notifications]
        SC2[Process Payment Transactions]
        SC3[Validate Seat Availability]
        SC4[Update Seat Status]
        SC5[Generate Booking Confirmation]
        SC6[Backup Database]
        SC7[Log System Activities]
        SC8[Monitor System Performance]
        SC9[Handle Error Recovery]
        SC10[Send SMS Notifications]
    end
    
    subgraph "PAYMENT GATEWAY USE CASES"
        PC1[Process Credit Card Payment]
        PC2[Process UPI Payment]
        PC3[Process Net Banking]
        PC4[Process Wallet Payment]
        PC5[Process Refund]
        PC6[Validate Payment]
        PC7[Generate Transaction Receipt]
    end
    
    %% User Actor Connections
    U --> UC1
    U --> UC2
    U --> UC3
    U --> UC4
    U --> UC5
    U --> UC6
    U --> UC7
    U --> UC8
    U --> UC9
    U --> UC10
    U --> UC11
    U --> UC12
    U --> UC13
    U --> UC14
    
    %% Admin Actor Connections
    A --> AC1
    A --> AC2
    A --> AC3
    A --> AC4
    A --> AC5
    A --> AC6
    A --> AC7
    A --> AC8
    A --> AC9
    A --> AC10
    A --> AC11
    A --> AC12
    A --> AC13
    A --> AC14
    A --> AC15
    A --> AC16
    A --> AC17
    A --> AC18
    A --> AC19
    A --> AC20
    
    %% System Actor Connections
    S --> SC1
    S --> SC2
    S --> SC3
    S --> SC4
    S --> SC5
    S --> SC6
    S --> SC7
    S --> SC8
    S --> SC9
    S --> SC10
    
    %% Payment Gateway Actor Connections
    PG --> PC1
    PG --> PC2
    PG --> PC3
    PG --> PC4
    PG --> PC5
    PG --> PC6
    PG --> PC7
    
    %% Use Case Dependencies
    UC8 --> SC2
    UC8 --> PC1
    UC8 --> PC2
    UC8 --> PC3
    UC8 --> PC4
    
    UC7 --> SC3
    UC7 --> SC4
    
    UC9 --> SC5
    UC9 --> SC1
    
    AC18 --> SC7
    AC19 --> SC7
    
    UC10 --> SC5
    UC10 --> SC1
    
    UC14 --> SC5
```

# Detailed Use Case Diagram

```mermaid
graph TB
    subgraph "PRIMARY ACTORS"
        U[User]
        A[Admin]
    end
    
    subgraph "SECONDARY ACTORS"
        PG[Payment Gateway]
        ES[Email Service]
        SMS[SMS Service]
        DB[Database]
    end
    
    subgraph "CORE USE CASES"
        subgraph "Authentication"
            UC_AUTH1[Register User]
            UC_AUTH2[Login User]
            UC_AUTH3[Logout User]
            UC_AUTH4[Reset Password]
        end
        
        subgraph "Movie Management"
            UC_MOVIE1[Browse Movies]
            UC_MOVIE2[Search Movies]
            UC_MOVIE3[Filter Movies]
            UC_MOVIE4[View Movie Details]
            UC_MOVIE5[Add Movie]
            UC_MOVIE6[Edit Movie]
            UC_MOVIE7[Delete Movie]
        end
        
        subgraph "Booking Management"
            UC_BOOK1[Select Showtime]
            UC_BOOK2[Choose Seats]
            UC_BOOK3[Create Booking]
            UC_BOOK4[View Bookings]
            UC_BOOK5[Cancel Booking]
            UC_BOOK6[Modify Booking]
        end
        
        subgraph "Payment Processing"
            UC_PAY1[Select Payment Method]
            UC_PAY2[Process Payment]
            UC_PAY3[Verify Payment]
            UC_PAY4[Generate Receipt]
            UC_PAY5[Process Refund]
        end
        
        subgraph "User Management"
            UC_USER1[View Profile]
            UC_USER2[Update Profile]
            UC_USER3[Change Password]
            UC_USER4[Manage Users]
            UC_USER5[User Analytics]
        end
        
        subgraph "Reporting"
            UC_REP1[Generate Reports]
            UC_REP2[View Analytics]
            UC_REP3[Export Data]
            UC_REP4[Booking Statistics]
        end
    end
    
    %% User Connections
    U --> UC_AUTH1
    U --> UC_AUTH2
    U --> UC_AUTH3
    U --> UC_AUTH4
    U --> UC_MOVIE1
    U --> UC_MOVIE2
    U --> UC_MOVIE3
    U --> UC_MOVIE4
    U --> UC_BOOK1
    U --> UC_BOOK2
    U --> UC_BOOK3
    U --> UC_BOOK4
    U --> UC_BOOK5
    U --> UC_BOOK6
    U --> UC_PAY1
    U --> UC_PAY2
    U --> UC_PAY3
    U --> UC_PAY4
    U --> UC_USER1
    U --> UC_USER2
    U --> UC_USER3
    
    %% Admin Connections
    A --> UC_AUTH2
    A --> UC_AUTH3
    A --> UC_MOVIE5
    A --> UC_MOVIE6
    A --> UC_MOVIE7
    A --> UC_BOOK4
    A --> UC_BOOK5
    A --> UC_BOOK6
    A --> UC_PAY5
    A --> UC_USER4
    A --> UC_USER5
    A --> UC_REP1
    A --> UC_REP2
    A --> UC_REP3
    A --> UC_REP4
    
    %% Secondary Actor Connections
    PG --> UC_PAY2
    PG --> UC_PAY3
    PG --> UC_PAY5
    ES --> UC_AUTH1
    ES --> UC_BOOK3
    ES --> UC_BOOK5
    SMS --> UC_BOOK3
    SMS --> UC_PAY2
    DB --> UC_AUTH1
    DB --> UC_AUTH2
    DB --> UC_MOVIE1
    DB --> UC_BOOK3
    DB --> UC_PAY2
```

# Use Case Scenarios

```mermaid
graph LR
    subgraph "BOOKING SCENARIO"
        S1[User Login] --> S2[Browse Movies]
        S2 --> S3[Select Movie]
        S3 --> S4[Choose Showtime]
        S4 --> S5[Select Seats]
        S5 --> S6[Enter Payment Details]
        S6 --> S7[Process Payment]
        S7 --> S8[Confirm Booking]
        S8 --> S9[Send Confirmation]
    end
    
    subgraph "ADMIN MANAGEMENT SCENARIO"
        A1[Admin Login] --> A2[View Dashboard]
        A2 --> A3[Add New Movie]
        A3 --> A4[Set Showtimes]
        A4 --> A5[Manage Pricing]
        A5 --> A6[View Bookings]
        A6 --> A7[Generate Reports]
    end
    
    subgraph "PAYMENT SCENARIO"
        P1[Select Payment Method] --> P2[Enter Details]
        P2 --> P3[Validate Information]
        P3 --> P4[Process Transaction]
        P4 --> P5[Verify Payment]
        P5 --> P6[Update Booking Status]
        P6 --> P7[Send Receipt]
    end
```

## Use Case Descriptions

### Primary Use Cases

#### User Registration
- **Actor**: User
- **Description**: New user creates an account with email and password
- **Preconditions**: User must provide valid email and password
- **Postconditions**: User account created, confirmation email sent
- **Main Flow**: User fills registration form → System validates data → Account created → Confirmation sent

#### Movie Booking
- **Actor**: User
- **Description**: User books movie tickets by selecting movie, showtime, and seats
- **Preconditions**: User must be logged in, movie must be available
- **Postconditions**: Booking created, payment processed, confirmation sent
- **Main Flow**: Select movie → Choose showtime → Select seats → Make payment → Confirm booking

#### Admin Movie Management
- **Actor**: Admin
- **Description**: Admin adds, edits, or deletes movie information
- **Preconditions**: Admin must be logged in with proper permissions
- **Postconditions**: Movie data updated in system
- **Main Flow**: Login as admin → Select movie management → Perform CRUD operations

### Secondary Use Cases

#### Payment Processing
- **Actor**: Payment Gateway
- **Description**: External payment service processes user payments
- **Preconditions**: Valid payment details provided
- **Postconditions**: Payment processed, transaction recorded
- **Main Flow**: Receive payment request → Validate details → Process payment → Return result

#### Email Notifications
- **Actor**: Email Service
- **Description**: System sends email notifications for various events
- **Preconditions**: Valid email address and notification event
- **Postconditions**: Email sent to user
- **Main Flow**: Trigger event → Generate email → Send notification



