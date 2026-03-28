// // API Response Types
// export interface ApiResponse<T = any> {
//   success: boolean;
//   data?: T;
//   message?: string;
//   errors?: any[];
//   pagination?: Pagination;
// }

// export interface Pagination {
//   page: number;
//   limit: number;
//   total: number;
//   pages: number;
// }

// // Auth Types
// export interface LoginCredentials {
//   email: string;
//   password: string;
// }

// export interface RegisterData {
//   name: string;
//   email: string;
//   password: string;
//   phone?: string;
//   role?: string;
// }

// export interface AuthResponse {
//   token: string;
//   user: User;
// }

// export interface User {
//   id: string;
//   name: string;
//   email: string;
//   role: 'admin' | 'user' | 'hotel_partner' | 'car_partner';
//   profileImage?: string;
//   phone?: string;
//   isActive: boolean;
//   isBlocked?: boolean;
//   createdAt?: string;
// }

// // Package Types
// export interface Package {
//   _id: string;
//   title: string;
//   slug: string;
//   description: string;
//   price: number;
//   discountPrice?: number;
//   duration: number;
//   maxPeople: number;
//   images?: Image[];
//   featuredImage?: Image;
//   isActive: boolean;
//   isFeatured: boolean;
//   rating: number;
//   reviewCount: number;
//   bookingCount: number;
//   createdAt: string;
// }

// export interface Image {
//   url: string;
//   publicId?: string;
// }

// // Booking Types
// export interface Booking {
//   _id: string;
//   bookingId: string;
//   user: User | string;
//   bookingType: 'package' | 'hotel' | 'car' | 'custom_package';
//   package?: Package | string;
//   hotel?: Hotel | string;
//   car?: Car | string;
//   customPackage?: CustomPackage | string;
//   bookingDetails: BookingDetails;
//   contactInfo: ContactInfo;
//   totalAmount: number;
//   discount: number;
//   taxAmount: number;
//   finalAmount: number;
//   paymentStatus: 'unpaid' | 'paid' | 'refunded' | 'failed';
//   bookingStatus: 'pending' | 'confirmed' | 'approved' | 'rejected' | 'cancelled' | 'completed';
//   createdAt: string;
// }

// export interface BookingDetails {
//   startDate: string;
//   endDate: string;
//   numberOfPeople?: number;
//   numberOfDays?: number;
//   roomType?: string;
//   numberOfRooms?: number;
// }

// export interface ContactInfo {
//   fullName: string;
//   email: string;
//   phone: string;
//   address?: string;
// }

// // Hotel Types
// export interface Hotel {
//   _id: string;
//   name: string;
//   partner: User | string;
//   location: HotelLocation;
//   starRating: number;
//   amenities: string[];
//   rooms: Room[];
//   isActive: boolean;
//   verified: boolean;
//   rating: number;
//   bookingCount: number;
// }

// export interface HotelLocation {
//   city: string;
//   area?: string;
//   address?: string;
// }

// export interface Room {
//   _id: string;
//   type: 'single' | 'double' | 'twin' | 'suite' | 'deluxe' | 'dormitory';
//   name: string;
//   pricePerNight: number;
//   capacity: number;
//   totalRooms: number;
//   availableRooms: number;
//   isActive: boolean;
// }

// // Car Types
// export interface Car {
//   _id: string;
//   model: string;
//   make: string;
//   year: number;
//   registrationNumber: string;
//   partner: User | string;
//   category: string;
//   capacity: CarCapacity;
//   pricePerDay: number;
//   availability: boolean;
//   isActive: boolean;
//   verified: boolean;
//   bookingCount: number;
// }

// export interface CarCapacity {
//   seats: number;
//   luggage: number;
// }

// // Custom Package Types
// export interface CustomPackage {
//   _id: string;
//   user: User | string;
//   destination: string;
//   activities: string[];
//   accommodation: string;
//   transport: string;
//   duration: {
//     startDate: string;
//     endDate: string;
//     totalDays: number;
//   };
//   numberOfPeople: number;
//   estimatedPrice: number;
//   finalPrice?: number;
//   status: 'pending' | 'reviewing' | 'approved' | 'rejected' | 'cancelled';
//   createdAt: string;
// }

// // Review Types
// export interface Review {
//   _id: string;
//   user: User | string;
//   reviewType: 'package' | 'hotel' | 'car';
//   itemId: string;
//   rating: number;
//   title?: string;
//   comment: string;
//   status: 'pending' | 'approved' | 'rejected';
//   createdAt: string;
// }

// // Contact Types
// export interface Contact {
//   _id: string;
//   name: string;
//   email: string;
//   phone?: string;
//   subject: string;
//   message: string;
//   status: 'new' | 'in_progress' | 'resolved' | 'closed';
//   priority: 'low' | 'medium' | 'high' | 'urgent';
//   createdAt: string;
// }

// // Partner Types
// export interface Partner extends User {
//   partnerDetails: {
//     companyName: string;
//     licenseNumber?: string;
//     gstNumber?: string;
//     verified: boolean;
//   };
// }

// // Filter Types
// export interface DateRange {
//   startDate?: string;
//   endDate?: string;
// }

// export interface PaginationParams {
//   page?: number;
//   limit?: number;
//   sortBy?: string;
// }

// export interface SearchParams extends PaginationParams {
//   search?: string;
//   status?: string;
// }