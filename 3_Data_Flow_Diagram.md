# Data Flow Diagram - Movie Ticket Booking Application

```mermaid
flowchart TD
    subgraph "EXTERNAL ENTITIES"
        U[User/Customer]
        A[Admin/Manager]
        PG[Payment Gateway]
        DB[Database]
    end
    
    subgraph "PROCESSES"
        P1[User Authentication]
        P2[Movie Browsing]
        P3[Seat Selection]
        P4[Payment Processing]
        P5[Booking Confirmation]
        P6[Admin Management]
        P7[Data Validation]
        P8[Report Generation]
    end
    
    subgraph "DATA STORES"
        D1[User Data]
        D2[Movie Data]
        D3[Booking Data]
        D4[Payment Data]
        D5[Theater Data]
        D6[Showtime Data]
    end
    
    %% User Authentication Flow
    U -->|Login Credentials| P1
    P1 -->|Validate User| D1
    D1 -->|User Info| P1
    P1 -->|Authentication Result| U
    
    %% Movie Browsing Flow
    U -->|Browse Request| P2
    P2 -->|Get Movies| D2
    D2 -->|Movie List| P2
    P2 -->|Display Movies| U
    
    %% Seat Selection Flow
    U -->|Select Showtime| P3
    P3 -->|Check Availability| D6
    D6 -->|Available Seats| P3
    P3 -->|Seat Selection| U
    
    %% Payment Processing Flow
    U -->|Payment Details| P4
    P4 -->|Process Payment| PG
    PG -->|Payment Result| P4
    P4 -->|Update Payment| D4
    D4 -->|Payment Status| P4
    P4 -->|Payment Confirmation| U
    
    %% Booking Confirmation Flow
    P3 -->|Booking Details| P5
    P5 -->|Create Booking| D3
    P5 -->|Update Showtime| D6
    D3 -->|Booking Confirmation| P5
    P5 -->|Booking Details| U
    
    %% Admin Management Flow
    A -->|Admin Login| P1
    P1 -->|Admin Validation| D1
    D1 -->|Admin Access| P1
    P1 -->|Admin Dashboard| A
    
    A -->|Manage Movies| P6
    P6 -->|Update Movies| D2
    D2 -->|Movie Updates| P6
    P6 -->|Management Result| A
    
    A -->|View Bookings| P6
    P6 -->|Get Bookings| D3
    D3 -->|Booking Data| P6
    P6 -->|Booking Reports| A
    
    %% Data Validation Flow
    P7 -->|Validate Data| D1
    P7 -->|Validate Data| D2
    P7 -->|Validate Data| D3
    P7 -->|Validate Data| D4
    
    %% Report Generation Flow
    A -->|Generate Reports| P8
    P8 -->|Get Data| D3
    P8 -->|Get Data| D4
    P8 -->|Get Data| D2
    D3 -->|Booking Stats| P8
    D4 -->|Payment Stats| P8
    D2 -->|Movie Stats| P8
    P8 -->|Reports| A
    
    %% Cross-process data flows
    P2 -.->|Movie Selection| P3
    P3 -.->|Booking Info| P4
    P4 -.->|Payment Success| P5
    P6 -.->|Movie Updates| P2
    P6 -.->|Showtime Updates| P3
```

# Detailed Data Flow Diagram

```mermaid
flowchart LR
    subgraph "LEVEL 0 - CONTEXT DIAGRAM"
        subgraph "SYSTEM"
            S[Movie Ticket Booking System]
        end
        
        U[Users] -->|Booking Requests| S
        A[Admins] -->|Management Operations| S
        PG[Payment Gateway] -->|Payment Processing| S
        S -->|Booking Confirmations| U
        S -->|Management Reports| A
        S -->|Payment Requests| PG
    end
    
    subgraph "LEVEL 1 - SYSTEM OVERVIEW"
        subgraph "USER INTERFACE"
            UI1[User Login/Register]
            UI2[Movie Browsing]
            UI3[Booking Interface]
            UI4[Payment Interface]
        end
        
        subgraph "ADMIN INTERFACE"
            AI1[Admin Login]
            AI2[Movie Management]
            AI3[User Management]
            AI4[Booking Management]
            AI5[Analytics Dashboard]
        end
        
        subgraph "BUSINESS LOGIC"
            BL1[Authentication Service]
            BL2[Movie Service]
            BL3[Booking Service]
            BL4[Payment Service]
            BL5[Admin Service]
        end
        
        subgraph "DATA ACCESS"
            DA1[User Repository]
            DA2[Movie Repository]
            DA3[Booking Repository]
            DA4[Payment Repository]
        end
        
        subgraph "DATABASE"
            DB1[Users Table]
            DB2[Movies Table]
            DB3[Bookings Table]
            DB4[Payments Table]
            DB5[Theaters Table]
            DB6[Showtimes Table]
        end
        
        %% User Interface to Business Logic
        UI1 --> BL1
        UI2 --> BL2
        UI3 --> BL3
        UI4 --> BL4
        
        %% Admin Interface to Business Logic
        AI1 --> BL1
        AI2 --> BL2
        AI3 --> BL5
        AI4 --> BL3
        AI5 --> BL5
        
        %% Business Logic to Data Access
        BL1 --> DA1
        BL2 --> DA2
        BL3 --> DA3
        BL4 --> DA4
        BL5 --> DA1
        BL5 --> DA2
        BL5 --> DA3
        
        %% Data Access to Database
        DA1 --> DB1
        DA2 --> DB2
        DA3 --> DB3
        DA4 --> DB4
        DA3 --> DB5
        DA3 --> DB6
    end
```

# Process Flow Diagram

```mermaid
flowchart TD
    Start([User Starts]) --> Login{User Logged In?}
    Login -->|No| Register[User Registration]
    Login -->|Yes| Browse[Browse Movies]
    Register --> Login
    
    Browse --> SelectMovie[Select Movie]
    SelectMovie --> SelectShowtime[Select Showtime]
    SelectShowtime --> SelectSeats[Select Seats]
    SelectSeats --> CheckAvailability{Seats Available?}
    
    CheckAvailability -->|No| SelectSeats
    CheckAvailability -->|Yes| Payment[Payment Process]
    
    Payment --> ProcessPayment{Payment Success?}
    ProcessPayment -->|No| Payment
    ProcessPayment -->|Yes| ConfirmBooking[Confirm Booking]
    
    ConfirmBooking --> UpdateDatabase[Update Database]
    UpdateDatabase --> SendConfirmation[Send Confirmation]
    SendConfirmation --> End([Booking Complete])
    
    subgraph "Admin Process"
        AdminStart([Admin Login]) --> AdminDashboard[Admin Dashboard]
        AdminDashboard --> ManageMovies[Movie Management]
        AdminDashboard --> ManageUsers[User Management]
        AdminDashboard --> ViewBookings[View Bookings]
        AdminDashboard --> GenerateReports[Generate Reports]
        
        ManageMovies --> UpdateMovies[Update Movie Data]
        ManageUsers --> UpdateUsers[Update User Data]
        ViewBookings --> BookingReports[Booking Reports]
        GenerateReports --> Analytics[Analytics Dashboard]
    end
    
    subgraph "Error Handling"
        Error[Error Occurred] --> LogError[Log Error]
        LogError --> ShowError[Show Error Message]
        ShowError --> Retry[Retry Operation]
        Retry --> Start
    end
```

## Data Flow Descriptions

### External Entities
- **User/Customer**: End users who book movie tickets
- **Admin/Manager**: Theater administrators who manage the system
- **Payment Gateway**: External service for processing payments
- **Database**: Data storage system

### Processes
- **User Authentication**: Validates user credentials and manages sessions
- **Movie Browsing**: Displays available movies and showtimes
- **Seat Selection**: Handles seat availability and selection
- **Payment Processing**: Processes payment transactions
- **Booking Confirmation**: Creates and confirms bookings
- **Admin Management**: Handles administrative operations
- **Data Validation**: Ensures data integrity and consistency
- **Report Generation**: Creates analytics and reports

### Data Stores
- **User Data**: User profiles, authentication, and preferences
- **Movie Data**: Movie information, metadata, and status
- **Booking Data**: Booking records, seat allocations, and status
- **Payment Data**: Payment transactions and history
- **Theater Data**: Theater locations, capacity, and facilities
- **Showtime Data**: Movie schedules, pricing, and availability


