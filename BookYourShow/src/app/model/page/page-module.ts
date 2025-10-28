export interface Page<T> {
  content: T[];          // list of records (e.g. users)
  totalElements: number; // total number of records in DB
  totalPages: number;    // total number of pages
  size: number;          // size of each page
  number: number;        // current page (0-based index)
}
