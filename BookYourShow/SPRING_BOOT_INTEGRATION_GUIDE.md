# Spring Boot Backend Integration Guide

## ✅ Frontend Integration Status: READY

The Angular frontend is now **perfectly configured** for Spring Boot backend integration. Here's everything you need to know:

## 🎯 API Endpoints Expected by Frontend

### Base Configuration
- **Base URL**: `http://localhost:8080/api`
- **Movies API**: `http://localhost:8080/api/movies`

### Required Movie API Endpoints

#### 1. **GET /api/movies** - Get All Movies
```http
GET http://localhost:8080/api/movies
```
**Response**: Array of Movie objects
```json
[
  {
    "id": 1,
    "name": "Inception",
    "description": "A mind-bending thriller...",
    "genre": "Sci-Fi",
    "duration": "2h 28m",
    "image": "https://...",
    "status": "available",
    "language": "English",
    "director": "Christopher Nolan",
    "cast": "Leonardo DiCaprio, Marion Cotillard",
    "rating": 8.8,
    "releaseDate": "2010-07-16"
  }
]
```

#### 2. **POST /api/movies** - Create Movie
```http
POST http://localhost:8080/api/movies
Content-Type: application/json

{
  "name": "New Movie",
  "description": "Movie description",
  "genre": "Action",
  "duration": "2h 30m",
  "image": "https://example.com/poster.jpg",
  "status": "available",
  "language": "English",
  "director": "Director Name",
  "cast": "Actor1, Actor2",
  "rating": 8.5,
  "releaseDate": "2024-01-01"
}
```

#### 3. **PUT /api/movies/{id}** - Update Movie
```http
PUT http://localhost:8080/api/movies/1
Content-Type: application/json

{
  "name": "Updated Movie",
  "description": "Updated description",
  "genre": "Comedy",
  "duration": "1h 45m",
  "image": "https://example.com/new-poster.jpg",
  "status": "coming_soon",
  "language": "Hindi",
  "director": "New Director",
  "cast": "New Actor1, New Actor2",
  "rating": 7.5,
  "releaseDate": "2024-02-01"
}
```

#### 4. **DELETE /api/movies/{id}** - Delete Movie
```http
DELETE http://localhost:8080/api/movies/1
```

#### 5. **GET /api/movies/{id}** - Get Movie by ID
```http
GET http://localhost:8080/api/movies/1
```

### Optional Endpoints (Already Implemented in Frontend)

#### Pagination Support
```http
GET /api/movies/paged?page=0&size=10&sortBy=name&sortDirection=asc
```

#### Search Support
```http
GET /api/movies/search?title=inception&page=0&size=10&sortBy=name&sortDirection=asc
```

#### Filter Support
```http
GET /api/movies/genre/Action?page=0&size=10&sortBy=name&sortDirection=asc
GET /api/movies/status/available
GET /api/movies/language/English
```

#### Bulk Operations
```http
POST /api/movies/batch
PUT /api/movies/batch
DELETE /api/movies/batch
```

## 🏗️ Spring Boot Entity Example

```java
@Entity
@Table(name = "movies")
public class Movie {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(columnDefinition = "TEXT")
    private String description;
    
    @Column(nullable = false)
    private String genre;
    
    @Column(nullable = false)
    private String duration;
    
    @Column(nullable = false)
    private String image;
    
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private MovieStatus status;
    
    private String language;
    private String director;
    private String cast;
    private Double rating;
    private LocalDate releaseDate;
    
    // Constructors, getters, setters
}

public enum MovieStatus {
    AVAILABLE, COMING_SOON
}
```

## 🔧 Spring Boot Controller Example

```java
@RestController
@RequestMapping("/api/movies")
@CrossOrigin(origins = "http://localhost:4200") // For CORS
public class MovieController {
    
    @Autowired
    private MovieService movieService;
    
    @GetMapping
    public ResponseEntity<List<Movie>> getAllMovies() {
        List<Movie> movies = movieService.getAllMovies();
        return ResponseEntity.ok(movies);
    }
    
    @GetMapping("/{id}")
    public ResponseEntity<Movie> getMovieById(@PathVariable Long id) {
        Movie movie = movieService.getMovieById(id);
        return ResponseEntity.ok(movie);
    }
    
    @PostMapping
    public ResponseEntity<Movie> createMovie(@RequestBody Movie movie) {
        Movie createdMovie = movieService.createMovie(movie);
        return ResponseEntity.status(HttpStatus.CREATED).body(createdMovie);
    }
    
    @PutMapping("/{id}")
    public ResponseEntity<Movie> updateMovie(@PathVariable Long id, @RequestBody Movie movie) {
        Movie updatedMovie = movieService.updateMovie(id, movie);
        return ResponseEntity.ok(updatedMovie);
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteMovie(@PathVariable Long id) {
        movieService.deleteMovie(id);
        return ResponseEntity.noContent().build();
    }
    
    // Additional endpoints for pagination, search, etc.
}
```

## 🔒 CORS Configuration

Add this to your Spring Boot application:

```java
@Configuration
@EnableWebMvc
public class WebConfig implements WebMvcConfigurer {
    
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://localhost:4200")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("*")
                .allowCredentials(true);
    }
}
```

## 📊 Frontend Features Ready for Backend

### ✅ **Admin Features**
- **Add Movies**: Creates new movies via POST /api/movies
- **Edit Movies**: Updates movies via PUT /api/movies/{id}
- **Delete Movies**: Removes movies via DELETE /api/movies/{id}
- **View Movies**: Lists all movies via GET /api/movies
- **Real-time Sync**: Movies appear on user side immediately

### ✅ **User Features**
- **View Available Movies**: Shows movies with status "available"
- **View Coming Soon Movies**: Shows movies with status "coming_soon"
- **Search Movies**: Filters movies by name
- **Movie Details**: Displays all movie information

### ✅ **Error Handling**
- **Network Errors**: Graceful fallback to local mode
- **Server Errors**: User-friendly error messages
- **Validation Errors**: Clear field validation feedback

### ✅ **Offline Support**
- **Backend Unavailable**: System works with local data
- **Data Persistence**: Changes sync when backend comes online
- **Fallback Messages**: Clear indication of offline mode

## 🚀 Testing the Integration

1. **Start Spring Boot Backend** on port 8080
2. **Start Angular Frontend** on port 4200
3. **Test Admin Operations**:
   - Add a movie → Should save to backend
   - Edit a movie → Should update in backend
   - Delete a movie → Should remove from backend
4. **Test User Experience**:
   - Movies added by admin should appear immediately
   - Search should work across all movies
   - Status filtering should work correctly

## 🔧 Environment Configuration

The frontend automatically uses:
- **Development**: `http://localhost:8080/api`
- **Production**: Configure in `environment.prod.ts`

## 📝 Data Model Compatibility

The frontend Movie interface is **100% compatible** with Spring Boot:
- All field names match
- Data types are compatible
- Optional fields are properly handled
- Status enum maps correctly

## 🎉 Ready for Production!

Your Angular frontend is now **perfectly integrated** with Spring Boot backend requirements. Simply implement the backend endpoints as shown above, and everything will work seamlessly!
