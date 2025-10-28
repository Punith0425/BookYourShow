# Sequence Diagram - Movie Ticket Booking Application

```mermaid
sequenceDiagram
    participant U as User
    participant F as Frontend
    participant C as Controller
    participant S as Service
    participant R as Repository
    participant D as Database
    
    Note over U,D: User Registration Process
    U->>F: Fill Registration Form
    F->>F: Validate Form Data
    F->>C: POST /api/users/register
    C->>S: createUser(userData)
    S->>S: Validate Email Uniqueness
    S->>S: Encrypt Password
    S->>R: save(user)
    R->>D: INSERT INTO users
    D-->>R: User Created
    R-->>S: User Object
    S-->>C: Created User
    C-->>F: HTTP 201 Created
    F-->>U: Registration Success
    
    Note over U,D: User Login Process
    U->>F: Enter Login Credentials
    F->>F: Validate Form
    F->>C: POST /api/users/authenticate
    C->>S: authenticateUser(email, password)
    S->>R: findByEmail(email)
    R->>D: SELECT * FROM users WHERE email
    D-->>R: User Data
    R-->>S: User Object
    S->>S: Validate Password
    S->>S: Generate JWT Token
    S-->>C: User + Token
    C-->>F: Authentication Success
    F->>F: Store Token in localStorage
    F-->>U: Redirect to Dashboard
    
    Note over U,D: Movie Booking Process
    U->>F: Browse Movies
    F->>C: GET /api/movies
    C->>S: getAllMovies()
    S->>R: findAll()
    R->>D: SELECT * FROM movies
    D-->>R: Movies List
    R-->>S: Movies
    S-->>C: Movies List
    C-->>F: Movies JSON
    F-->>U: Display Movies
    
    U->>F: Select Movie
    F->>C: GET /api/showtimes/movie/{id}
    C->>S: getShowtimesByMovie(movieId)
    S->>R: findByMovieId(movieId)
    R->>D: SELECT * FROM showtimes WHERE movie_id
    D-->>R: Showtimes List
    R-->>S: Showtimes
    S-->>C: Showtimes List
    C-->>F: Showtimes JSON
    F-->>U: Display Showtimes
    
    U->>F: Select Showtime & Seats
    F->>C: POST /api/bookings
    C->>S: createBooking(bookingData)
    S->>S: Validate Seat Availability
    S->>S: Calculate Total Amount
    S->>R: save(booking)
    R->>D: INSERT INTO bookings
    D-->>R: Booking Created
    R-->>S: Booking Object
    S-->>C: Booking Created
    C-->>F: Booking Success
    F-->>U: Show Booking Details
    
    Note over U,D: Payment Processing
    U->>F: Proceed to Payment
    F->>C: POST /api/payments
    C->>S: processPayment(paymentData)
    S->>S: Validate Payment Details
    S->>S: Process Payment Gateway
    S->>R: save(payment)
    R->>D: INSERT INTO payments
    D-->>R: Payment Recorded
    R-->>S: Payment Object
    S-->>C: Payment Success
    C-->>F: Payment Confirmation
    F-->>U: Show Payment Success
    
    Note over U,D: Admin Movie Management
    U->>F: Admin Login
    F->>C: POST /api/users/authenticate
    C->>S: authenticateUser(adminCredentials)
    S->>R: findByEmail(adminEmail)
    R->>D: SELECT * FROM users WHERE email AND role='ADMIN'
    D-->>R: Admin User
    R-->>S: Admin Object
    S-->>C: Admin + Token
    C-->>F: Admin Authentication
    F-->>U: Redirect to Admin Dashboard
    
    U->>F: Add New Movie
    F->>C: POST /api/movies
    C->>S: createMovie(movieData)
    S->>S: Validate Movie Data
    S->>R: save(movie)
    R->>D: INSERT INTO movies
    D-->>R: Movie Created
    R-->>S: Movie Object
    S-->>C: Movie Created
    C-->>F: Movie Success
    F-->>U: Show Movie Added
```

# Class Diagram - Movie Ticket Booking Application

```mermaid
classDiagram
    class User {
        -Long id
        -String name
        -String email
        -String password
        -String phone
        -Role role
        -String avatar
        -LocalDateTime createdAt
        -LocalDateTime updatedAt
        +User()
        +User(name, email, password)
        +authenticate(password) boolean
        +updateProfile(profileData) void
        +changePassword(newPassword) void
        +isAdmin() boolean
        +getBookings() List~Booking~
    }
    
    class Movie {
        -Long id
        -String title
        -String name
        -String description
        -String genre
        -String duration
        -String language
        -String director
        -String cast
        -String image
        -Double rating
        -LocalDate releaseDate
        -MovieStatus status
        -List~Showtime~ showtimes
        +Movie()
        +Movie(title, genre, duration)
        +addShowtime(showtime) void
        +updateStatus(status) void
        +getAvailableShowtimes() List~Showtime~
        +isAvailable() boolean
    }
    
    class Theater {
        -Long id
        -String name
        -String location
        -String address
        -Integer capacity
        -String facilities
        -List~Showtime~ showtimes
        -LocalDateTime createdAt
        -LocalDateTime updatedAt
        +Theater()
        +Theater(name, location, capacity)
        +addShowtime(showtime) void
        +getCapacity() Integer
        +getAvailableSeats(showtime) Integer
        +updateCapacity(newCapacity) void
    }
    
    class Showtime {
        -Long id
        -Movie movie
        -Theater theater
        -LocalDate showDate
        -LocalTime showTime
        -Double price
        -Integer availableSeats
        -List~Booking~ bookings
        -LocalDateTime createdAt
        -LocalDateTime updatedAt
        +Showtime()
        +Showtime(movie, theater, date, time)
        +bookSeat(seatNumber) boolean
        +updateAvailability() void
        +calculatePrice() Double
        +isSeatAvailable(seatNumber) boolean
    }
    
    class Booking {
        -Long id
        -User user
        -Showtime showtime
        -Long movieId
        -Long theaterId
        -LocalDateTime bookingDate
        -Double totalAmount
        -Double amount
        -Integer numberOfSeats
        -List~String~ seatNumbers
        -BookingStatus status
        -LocalDateTime createdAt
        -LocalDateTime updatedAt
        +Booking()
        +Booking(user, showtime, seats)
        +confirm() void
        +cancel() void
        +calculateTotal() Double
        +isConfirmed() boolean
        +getSeatNumbers() List~String~
    }
    
    class Payment {
        -Long id
        -Booking booking
        -Double amount
        -String paymentMethod
        -String transactionId
        -PaymentStatus status
        -LocalDateTime createdAt
        -LocalDateTime updatedAt
        +Payment()
        +Payment(booking, amount, method)
        +process() boolean
        +refund() boolean
        +isSuccessful() boolean
        +getTransactionDetails() String
    }
    
    class BookingSeat {
        -Long bookingId
        -String seatNumber
        +BookingSeat()
        +BookingSeat(bookingId, seatNumber)
        +getSeatNumber() String
        +setSeatNumber(seatNumber) void
    }
    
    class UserController {
        -UserService userService
        +register(user) ResponseEntity~User~
        +authenticate(loginRequest) ResponseEntity~User~
        +getAllUsers() ResponseEntity~List~User~~
        +getUserById(id) ResponseEntity~User~
        +updateUser(id, user) ResponseEntity~User~
        +deleteUser(id) ResponseEntity~Void~
    }
    
    class MovieController {
        -MovieService movieService
        +getAllMovies() ResponseEntity~List~Movie~~
        +getMovieById(id) ResponseEntity~Movie~
        +createMovie(movie) ResponseEntity~Movie~
        +updateMovie(id, movie) ResponseEntity~Movie~
        +deleteMovie(id) ResponseEntity~Void~
        +searchMovies(query) ResponseEntity~List~Movie~~
    }
    
    class BookingController {
        -BookingService bookingService
        +createBooking(booking) ResponseEntity~Booking~
        +getUserBookings(userId) ResponseEntity~List~Booking~~
        +getBookingById(id) ResponseEntity~Booking~
        +cancelBooking(id) ResponseEntity~Booking~
        +getAllBookings() ResponseEntity~List~Booking~~
    }
    
    class PaymentController {
        -PaymentService paymentService
        +processPayment(payment) ResponseEntity~Payment~
        +getPaymentById(id) ResponseEntity~Payment~
        +getPaymentsByBooking(bookingId) ResponseEntity~List~Payment~~
        +refundPayment(id) ResponseEntity~Payment~
    }
    
    class UserService {
        -UserRepository userRepository
        -PasswordEncoder passwordEncoder
        +createUser(user) User
        +authenticateUser(email, password) Optional~User~
        +getAllUsers() List~User~
        +getUserById(id) Optional~User~
        +updateUser(id, user) User
        +deleteUser(id) void
        +existsByEmail(email) boolean
    }
    
    class MovieService {
        -MovieRepository movieRepository
        +getAllMovies() List~Movie~
        +getMovieById(id) Optional~Movie~
        +createMovie(movie) Movie
        +updateMovie(id, movie) Movie
        +deleteMovie(id) void
        +searchMovies(query) List~Movie~
        +getMoviesByGenre(genre) List~Movie~
    }
    
    class BookingService {
        -BookingRepository bookingRepository
        -ShowtimeRepository showtimeRepository
        +createBooking(booking) Booking
        +getUserBookings(userId) List~Booking~
        +getBookingById(id) Optional~Booking~
        +cancelBooking(id) Booking
        +getAllBookings() List~Booking~
        +validateSeatAvailability(showtimeId, seats) boolean
    }
    
    class PaymentService {
        -PaymentRepository paymentRepository
        -BookingRepository bookingRepository
        +processPayment(payment) Payment
        +getPaymentById(id) Optional~Payment~
        +getPaymentsByBooking(bookingId) List~Payment~
        +refundPayment(id) Payment
        +validatePayment(payment) boolean
    }
    
    %% Relationships
    User ||--o{ Booking : makes
    Movie ||--o{ Showtime : has
    Theater ||--o{ Showtime : hosts
    Showtime ||--o{ Booking : booked_for
    Booking ||--|| Payment : has
    Booking ||--o{ BookingSeat : contains
    
    %% Controller to Service relationships
    UserController --> UserService
    MovieController --> MovieService
    BookingController --> BookingService
    PaymentController --> PaymentService
    
    %% Service to Repository relationships
    UserService --> UserRepository
    MovieService --> MovieRepository
    BookingService --> BookingRepository
    PaymentService --> PaymentRepository
```

## Class Descriptions

### Entity Classes
- **User**: Represents user accounts with authentication and profile information
- **Movie**: Contains movie details, metadata, and status information
- **Theater**: Represents theater locations with capacity and facility information
- **Showtime**: Links movies to theaters with specific dates, times, and pricing
- **Booking**: Represents user bookings with seat allocation and payment information
- **Payment**: Handles payment transactions and status tracking
- **BookingSeat**: Junction table for booking and seat number relationships

### Controller Classes
- **UserController**: Handles user registration, authentication, and profile management
- **MovieController**: Manages movie CRUD operations and search functionality
- **BookingController**: Handles booking creation, management, and cancellation
- **PaymentController**: Processes payments and handles refunds

### Service Classes
- **UserService**: Implements user business logic and authentication
- **MovieService**: Handles movie business logic and search algorithms
- **BookingService**: Manages booking business logic and seat allocation
- **PaymentService**: Processes payments and handles transaction logic


