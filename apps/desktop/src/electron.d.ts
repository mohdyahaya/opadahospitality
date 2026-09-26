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

interface Room {
  id: string;
  number: string;
  floor: string | null;
  status: string;
  price: number | null;
  notes: string | null;
  roomTypeId: string;
  roomTypeName: string;
  roomTypePrice: number;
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
  };
}