/**
 * API types derived from Library API Swagger
 * @see https://library-backend-production-b9cf.up.railway.app/api-swagger/
 */

// ============== Auth ==============

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  phone?: string;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  user?: User;
}

// ============== User / Me ==============

export interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  photo?: string;
  role?: "USER" | "ADMIN";
  createdAt?: string;
  updatedAt?: string;
}

export interface MeProfile extends User {
  loanStatistics?: LoanStatistics;
}

export interface LoanStatistics {
  totalLoans?: number;
  activeLoans?: number;
  returnedLoans?: number;
  overdueLoans?: number;
}

export interface UpdateMeRequest {
  name?: string;
  phone?: string;
  photo?: string;
}

// ============== Author ==============

export interface Author {
  id: string;
  name: string;
  bio?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateAuthorRequest {
  name: string;
  bio?: string;
}

export type UpdateAuthorRequest = Partial<CreateAuthorRequest>;

// ============== Category ==============

export interface Category {
  id: string;
  name: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCategoryRequest {
  name: string;
  description?: string;
}

export type UpdateCategoryRequest = Partial<CreateCategoryRequest>;

// ============== Book ==============

export interface Book {
  id: string;
  title: string;
  isbn?: string;
  author: Author;
  category: Category;
  cover?: string;
  description?: string;
  rating?: number;
  reviewCount?: number;
  totalCopies?: number;
  availableCopies?: number;
  pageCount?: number;
  reviews?: Review[];
  createdAt?: string;
  updatedAt?: string;
}

export interface BookListItem {
  id: string;
  title: string;
  isbn?: string;
  author: Author;
  category: Category;
  cover?: string;
  rating?: number;
  reviewCount?: number;
  totalCopies?: number;
  availableCopies?: number;
}

export interface CreateBookRequest {
  title: string;
  isbn?: string;
  authorId: string;
  categoryId: string;
  cover?: string;
  description?: string;
  totalCopies: number;
}

export type UpdateBookRequest = Partial<CreateBookRequest>;

// ============== Review ==============

export interface Review {
  id: string;
  bookId: string;
  book?: BookListItem | Book;
  userId: string;
  user?: Pick<User, "id" | "name" | "photo">;
  rating: number;
  comment?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface CreateReviewRequest {
  bookId: string;
  star: number;
  comment?: string;
}

// ============== Loan ==============

export type LoanStatus = "BORROWED" | "RETURNED" | "OVERDUE";

export interface Loan {
  id: string;
  userId: string;
  user?: User;
  bookId: string;
  book?: BookListItem | Book;
  borrowDate: string;
  dueAt: string;
  returnedAt?: string | null;
  status: LoanStatus;
  durationDays?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface BorrowBookRequest {
  bookId: string;
  borrowDate?: string;
  durationDays?: 3 | 5 | 10;
}

export interface LoanFromCartRequest {
  itemIds: string[];
  borrowDate: string;
  durationDays: 3 | 5 | 10;
}

export interface UpdateLoanRequest {
  dueAt?: string;
  status?: LoanStatus;
}

// ============== Cart ==============

export interface CartItem {
  id: string;
  bookId: string;
  book?: BookListItem | Book;
  userId: string;
  createdAt?: string;
}

export interface CartCheckoutPayload {
  user: User;
  books: BookListItem[];
  items: CartItem[];
}

export interface AddCartItemRequest {
  bookId: string;
}

// ============== Pagination & Filters ==============

export interface PaginationParams {
  page?: number;
  limit?: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages?: number;
}

export interface BooksQueryParams extends PaginationParams {
  category?: string;
  categoryId?: string;
  rating?: number;
  search?: string;
  q?: string;
}

export interface LoansQueryParams extends PaginationParams {
  status?: LoanStatus | "ALL" | "ACTIVE" | "RETURNED" | "OVERDUE";
}

export interface AuthorsQueryParams extends PaginationParams {
  q?: string;
}

export interface AdminUsersQueryParams extends PaginationParams {
  search?: string;
  q?: string;
}

// ============== Admin ==============

export interface AdminOverview {
  totalBooks?: number;
  totalUsers?: number;
  totalLoans?: number;
  activeLoans?: number;
  overdueLoans?: number;
  topBorrowedBooks?: Array<BookListItem & { borrowCount?: number }>;
}

export interface CreateLoanByAdminRequest {
  userId: string;
  bookId: string;
  borrowDate?: string;
  dueAt?: string;
  durationDays?: number;
}

// ============== API Response wrappers ==============

export interface ApiError {
  statusCode: number;
  message: string | string[];
  error?: string;
}

export interface ApiMessageResponse {
  message: string;
}
