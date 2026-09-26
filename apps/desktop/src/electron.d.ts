interface DatabaseTestResult {
  success: boolean;
  message: string;
}

interface Business {
  id: string;
  name: string;
  address: string | null;
  phone: string | null;
  email: string | null;
  website: string | null;
  taxNumber: string | null;
  logoPath: string | null;
  currency: string;
  timezone: string;
  createdAt: string;
  updatedAt: string;
}

interface BusinessFormData {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  taxNumber?: string;
  currency?: string;
  timezone?: string;
}

interface RoomType {
  id: string;
  name: string;
  description: string | null;
  capacity: number;
  price: number;
  createdAt: string;
  updatedAt: string;
}

interface RoomTypeFormData {
  name: string;
  description?: string;
  capacity: number;
  price: number;
}

interface RoomTypeSummary {
  id: string;
  name: string;
  description: string | null;
  capacity: number;
  price: number;
}

interface RoomTypeSummary {
  id: string;
  name: string;
  description: string | null;
  capacity: number;
  price: number;
}

interface Room {
  id: string;
  businessId: string;
  roomTypeId: string;
  number: string;
  floor: string | null;
  status: string;
  price: number | null;
  notes: string | null;

  // Existing Rooms screen fields
  roomTypeName: string;
  roomTypePrice: number;

  // Reservation screen / detailed room data
  roomType: RoomTypeSummary;

  createdAt: string;
  updatedAt: string;
}

interface RoomFormData {
  roomTypeId: string;
  number: string;
  floor?: string;
  status?: string;
  price?: number | null;
  notes?: string;
}

interface Guest {
  id: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  nationality: string | null;
  idType: string | null;
  idNumber: string | null;
  dateOfBirth: string | null;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

interface GuestFormData {
  firstName: string;
  lastName: string;
  phone?: string;
  email?: string;
  address?: string;
  nationality?: string;
  idType?: string;
  idNumber?: string;
  dateOfBirth?: string;
  notes?: string;
}

interface Stay {
  id: string;
  businessId: string;
  guestId: string;
  roomId: string;
  reservationId: string | null;

  checkInAt: string;
  expectedOutAt: string;
  checkOutAt: string | null;

  status: "ACTIVE" | "CHECKED_OUT" | "CANCELLED";

  adults: number;
  children: number;
  notes: string | null;

  guest: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string | null;
    email: string | null;
  };

  room: {
    id: string;
    number: string;
    floor: string | null;
    status: string;

    roomType: {
      id: string;
      name: string;
      price: number;
    };
  };

  reservation: {
    id: string;
    confirmationNo: string;
  } | null;
}

interface Window {
  opada: {
    database: {
      testConnection: () => Promise<DatabaseTestResult>;
    };

    business: {
      get: () => Promise<Business | null>;
      save: (data: BusinessFormData) => Promise<Business>;
    };

    roomTypes: {
      list: () => Promise<RoomType[]>;

      create: (
        data: RoomTypeFormData
      ) => Promise<RoomType>;

      update: (
        data: RoomTypeFormData & { id: string }
      ) => Promise<RoomType>;

      delete: (
        id: string
      ) => Promise<{ success: boolean }>;
    };

    rooms: {
      list: () => Promise<Room[]>;

      create: (
        data: RoomFormData
      ) => Promise<Room>;

      update: (
        data: RoomFormData & { id: string }
      ) => Promise<Room>;

      delete: (
        id: string
      ) => Promise<{ success: boolean }>;
    };

    guests: {
      list: () => Promise<Guest[]>;

      create: (
        data: GuestFormData
      ) => Promise<Guest>;

      update: (
        data: GuestFormData & { id: string }
      ) => Promise<Guest>;

      delete: (
        id: string
      ) => Promise<{ success: boolean }>;
    };

    reservations: {
      list: () => Promise<Reservation[]>;

      create: (
        data: ReservationFormData
      ) => Promise<Reservation>;

      update: (
        data: ReservationFormData & {
          id: string;
        }
      ) => Promise<Reservation>;

      cancel: (
        id: string
      ) => Promise<{
        success: boolean;
        id: string;
        status: ReservationStatus;
      }>;
    };

    checkIn: (
      id: string
    ) => Promise<Stay>;
  };

    stays: {
      list: () => Promise<Stay[]>;
      checkOut: (id: string) => Promise<Stay>;
    };
}

interface ReservationGuest {
  id: string;
  firstName: string;
  lastName: string;
  phone: string | null;
  email: string | null;
}

interface ReservationRoomType {
  id: string;
  name: string;
  price: number;
}

interface ReservationRoom {
  id: string;
  number: string;
  floor: string | null;
  status: string;
  roomType: ReservationRoomType | null;
}

type ReservationStatus =
  | "PENDING"
  | "CONFIRMED"
  | "CHECKED_IN"
  | "CHECKED_OUT"
  | "CANCELLED"
  | "NO_SHOW";

interface Reservation {
  id: string;
  confirmationNo: string;

  guest: ReservationGuest;

  room: ReservationRoom | null;

  checkInDate: string;
  checkOutDate: string;

  adults: number;
  children: number;

  status: ReservationStatus;

  notes: string | null;

  createdAt: string;
  updatedAt: string;
}

interface ReservationFormData {
  guestId: string;
  roomId?: string;
  checkInDate: string;
  checkOutDate: string;
  adults?: number;
  children?: number;
  status?: ReservationStatus;
  notes?: string;
}