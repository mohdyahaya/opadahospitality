import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  prisma,
  ReservationStatus,
  StayStatus,
} from "@opada/database";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isDev = !app.isPackaged;

function createWindow() {
  const window = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1100,
    minHeight: 700,

    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.cjs"),
    },
  });

  if (isDev) {
  window.loadURL("http://localhost:5173");

  window.webContents.openDevTools();
}
   else {
    window.loadFile(
      path.join(app.getAppPath(), "dist", "index.html")
    );
  }
}

ipcMain.handle("database:test-connection", async () => {
  try {
    const businessCount = await prisma.business.count();

    return {
      success: true,
      message: `Database connection successful. Business records: ${businessCount}`,
    };
  } catch (error) {
    console.error("Database test failed:", error);

    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Database test failed.",
    };
  }
});

ipcMain.handle("business:get", async () => {
  const business = await prisma.business.findFirst();

  return business;
});

ipcMain.handle(
  "business:save",
  async (
    _event,
    data: {
      name: string;
      address?: string;
      phone?: string;
      email?: string;
      website?: string;
      taxNumber?: string;
      currency?: string;
      timezone?: string;
    }
  ) => {
    const existingBusiness = await prisma.business.findFirst();

    if (existingBusiness) {
      return prisma.business.update({
        where: {
          id: existingBusiness.id,
        },
        data: {
          name: data.name,
          address: data.address || null,
          phone: data.phone || null,
          email: data.email || null,
          website: data.website || null,
          taxNumber: data.taxNumber || null,
          currency: data.currency || "NGN",
          timezone: data.timezone || "Africa/Lagos",
        },
      });
    }

    return prisma.business.create({
      data: {
        name: data.name,
        address: data.address || null,
        phone: data.phone || null,
        email: data.email || null,
        website: data.website || null,
        taxNumber: data.taxNumber || null,
        currency: data.currency || "NGN",
        timezone: data.timezone || "Africa/Lagos",
      },
    });
  }
);

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

ipcMain.handle("room-type:list", async () => {
  const business = await prisma.business.findFirst();

  if (!business) {
    throw new Error("Business information has not been configured.");
  }

  const roomTypes = await prisma.roomType.findMany({
    where: {
      businessId: business.id,
    },
    orderBy: {
      name: "asc",
    },
  });

  return roomTypes.map((roomType) => ({
    id: roomType.id,
    name: roomType.name,
    description: roomType.description,
    capacity: roomType.capacity,
    price: Number(roomType.price),
    createdAt: roomType.createdAt.toISOString(),
    updatedAt: roomType.updatedAt.toISOString(),
  }));
});

ipcMain.handle(
  "room-type:create",
  async (
    _event,
    data: {
      name: string;
      description?: string;
      capacity: number;
      price: number;
    }
  ) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Please configure the business information first."
      );
    }

    const name = data.name.trim();

    if (!name) {
      throw new Error("Room type name is required.");
    }

    const existingRoomType = await prisma.roomType.findUnique({
      where: {
        businessId_name: {
          businessId: business.id,
          name,
        },
      },
    });

    if (existingRoomType) {
      throw new Error(
        "A room type with this name already exists."
      );
    }

    const roomType = await prisma.roomType.create({
      data: {
        businessId: business.id,
        name,
        description: data.description?.trim() || null,
        capacity: Math.max(1, Math.floor(data.capacity)),
        price: data.price,
      },
    });

    return {
      id: roomType.id,
      name: roomType.name,
      description: roomType.description,
      capacity: roomType.capacity,
      price: Number(roomType.price),
      createdAt: roomType.createdAt.toISOString(),
      updatedAt: roomType.updatedAt.toISOString(),
    };
  }
);

ipcMain.handle(
  "room-type:update",
  async (
    _event,
    data: {
      id: string;
      name: string;
      description?: string;
      capacity: number;
      price: number;
    }
  ) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Please configure the business information first."
      );
    }

    const name = data.name.trim();

    if (!name) {
      throw new Error("Room type name is required.");
    }

    const duplicate = await prisma.roomType.findFirst({
      where: {
        businessId: business.id,
        name,
        NOT: {
          id: data.id,
        },
      },
    });

    if (duplicate) {
      throw new Error(
        "Another room type already uses this name."
      );
    }

    const roomType = await prisma.roomType.update({
      where: {
        id: data.id,
      },
      data: {
        name,
        description: data.description?.trim() || null,
        capacity: Math.max(1, Math.floor(data.capacity)),
        price: data.price,
      },
    });

    return {
      id: roomType.id,
      name: roomType.name,
      description: roomType.description,
      capacity: roomType.capacity,
      price: Number(roomType.price),
      createdAt: roomType.createdAt.toISOString(),
      updatedAt: roomType.updatedAt.toISOString(),
    };
  }
);

ipcMain.handle(
  "room-type:delete",
  async (_event, id: string) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Business information has not been configured."
      );
    }

    const roomType = await prisma.roomType.findFirst({
      where: {
        id,
        businessId: business.id,
      },
      include: {
        _count: {
          select: {
            rooms: true,
          },
        },
      },
    });

    if (!roomType) {
      throw new Error("Room type not found.");
    }

    if (roomType._count.rooms > 0) {
      throw new Error(
        "This room type cannot be deleted because rooms are already assigned to it."
      );
    }

    await prisma.roomType.delete({
      where: {
        id: roomType.id,
      },
    });

    return {
      success: true,
    };
  }
);

ipcMain.handle("room:list", async () => {
  const business = await prisma.business.findFirst();

  if (!business) {
    throw new Error(
      "Business information has not been configured."
    );
  }

  const rooms = await prisma.room.findMany({
    where: {
      businessId: business.id,
    },
    include: {
      roomType: true,
    },
    orderBy: {
      number: "asc",
    },
  });

  return rooms.map((room) => ({
    id: room.id,
    businessId: room.businessId,
    roomTypeId: room.roomTypeId,
    number: room.number,
    floor: room.floor,
    status: room.status,
    price: room.price !== null ? Number(room.price) : null,
    notes: room.notes,

    // Existing Rooms screen fields
    roomTypeName: room.roomType.name,
    roomTypePrice: Number(room.roomType.price),

    // Detailed room type information
    roomType: {
      id: room.roomType.id,
      name: room.roomType.name,
      description: room.roomType.description,
      capacity: room.roomType.capacity,
      price: Number(room.roomType.price),
    },

    createdAt: room.createdAt.toISOString(),
    updatedAt: room.updatedAt.toISOString(),
  }));
});

ipcMain.handle(
  "room:create",
  async (
    _event,
    data: {
      roomTypeId: string;
      number: string;
      floor?: string;
      status?: string;
      price?: number | null;
      notes?: string;
    }
  ) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Please configure the business information first."
      );
    }

    const number = data.number.trim();

    if (!number) {
      throw new Error("Room number is required.");
    }

    const roomType = await prisma.roomType.findFirst({
      where: {
        id: data.roomTypeId,
        businessId: business.id,
      },
    });

    if (!roomType) {
      throw new Error("Selected room type was not found.");
    }

    const existingRoom = await prisma.room.findFirst({
      where: {
        businessId: business.id,
        number,
      },
    });

    if (existingRoom) {
      throw new Error(
        "A room with this number already exists."
      );
    }

    const room = await prisma.room.create({
      data: {
        businessId: business.id,
        roomTypeId: roomType.id,
        number,
        floor: data.floor?.trim() || null,
        status: data.status || "AVAILABLE",
        price:
          data.price !== null && data.price !== undefined
            ? data.price
            : null,
        notes: data.notes?.trim() || null,
      },
      include: {
        roomType: true,
      },
    });

    return {
      id: room.id,
      number: room.number,
      floor: room.floor,
      status: room.status,
      price: room.price !== null ? Number(room.price) : null,
      notes: room.notes,
      roomTypeId: room.roomTypeId,
      roomTypeName: room.roomType.name,
      roomTypePrice: Number(room.roomType.price),
      createdAt: room.createdAt.toISOString(),
      updatedAt: room.updatedAt.toISOString(),
    };
  }
);

ipcMain.handle(
  "room:update",
  async (
    _event,
    data: {
      id: string;
      roomTypeId: string;
      number: string;
      floor?: string;
      status?: string;
      price?: number | null;
      notes?: string;
    }
  ) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Please configure the business information first."
      );
    }

    const number = data.number.trim();

    if (!number) {
      throw new Error("Room number is required.");
    }

    const room = await prisma.room.findFirst({
      where: {
        id: data.id,
        businessId: business.id,
      },
    });

    if (!room) {
      throw new Error("Room not found.");
    }

    const roomType = await prisma.roomType.findFirst({
      where: {
        id: data.roomTypeId,
        businessId: business.id,
      },
    });

    if (!roomType) {
      throw new Error("Selected room type was not found.");
    }

    const duplicate = await prisma.room.findFirst({
      where: {
        businessId: business.id,
        number,
        NOT: {
          id: data.id,
        },
      },
    });

    if (duplicate) {
      throw new Error(
        "Another room already uses this room number."
      );
    }

    const updatedRoom = await prisma.room.update({
      where: {
        id: data.id,
      },
      data: {
        roomTypeId: roomType.id,
        number,
        floor: data.floor?.trim() || null,
        status: data.status || "AVAILABLE",
        price:
          data.price !== null && data.price !== undefined
            ? data.price
            : null,
        notes: data.notes?.trim() || null,
      },
      include: {
        roomType: true,
      },
    });

    return {
      id: updatedRoom.id,
      number: updatedRoom.number,
      floor: updatedRoom.floor,
      status: updatedRoom.status,
      price:
        updatedRoom.price !== null
          ? Number(updatedRoom.price)
          : null,
      notes: updatedRoom.notes,
      roomTypeId: updatedRoom.roomTypeId,
      roomTypeName: updatedRoom.roomType.name,
      roomTypePrice: Number(updatedRoom.roomType.price),
      createdAt: updatedRoom.createdAt.toISOString(),
      updatedAt: updatedRoom.updatedAt.toISOString(),
    };
  }
);

ipcMain.handle(
  "room:delete",
  async (_event, id: string) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Business information has not been configured."
      );
    }

    const room = await prisma.room.findFirst({
      where: {
        id,
        businessId: business.id,
      },
      include: {
        _count: {
          select: {
            reservations: true,
            stays: true,
          },
        },
      },
    });

    if (!room) {
      throw new Error("Room not found.");
    }

    if (
      room._count.reservations > 0 ||
      room._count.stays > 0
    ) {
      throw new Error(
        "This room cannot be deleted because it has reservation or stay records."
      );
    }

    await prisma.room.delete({
      where: {
        id: room.id,
      },
    });

    return {
      success: true,
    };
  }
);

ipcMain.handle("guest:list", async () => {
  const business = await prisma.business.findFirst();

  if (!business) {
    throw new Error(
      "Business information has not been configured."
    );
  }

  const guests = await prisma.guest.findMany({
    where: {
      businessId: business.id,
    },
    orderBy: [
      {
        firstName: "asc",
      },
      {
        lastName: "asc",
      },
    ],
  });

  return guests.map((guest) => ({
    id: guest.id,
    firstName: guest.firstName,
    lastName: guest.lastName,
    phone: guest.phone,
    email: guest.email,
    address: guest.address,
    nationality: guest.nationality,
    idType: guest.idType,
    idNumber: guest.idNumber,
    dateOfBirth: guest.dateOfBirth
      ? guest.dateOfBirth.toISOString()
      : null,
    notes: guest.notes,
    createdAt: guest.createdAt.toISOString(),
    updatedAt: guest.updatedAt.toISOString(),
  }));
});

ipcMain.handle(
  "guest:create",
  async (
    _event,
    data: {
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
  ) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Please configure the business information first."
      );
    }

    const firstName = data.firstName.trim();
    const lastName = data.lastName.trim();

    if (!firstName) {
      throw new Error("First name is required.");
    }

    if (!lastName) {
      throw new Error("Last name is required.");
    }

    const guest = await prisma.guest.create({
      data: {
        businessId: business.id,
        firstName,
        lastName,
        phone: data.phone?.trim() || null,
        email: data.email?.trim() || null,
        address: data.address?.trim() || null,
        nationality: data.nationality?.trim() || null,
        idType: data.idType?.trim() || null,
        idNumber: data.idNumber?.trim() || null,
        dateOfBirth: data.dateOfBirth
          ? new Date(data.dateOfBirth)
          : null,
        notes: data.notes?.trim() || null,
      },
    });

    return {
      id: guest.id,
      firstName: guest.firstName,
      lastName: guest.lastName,
      phone: guest.phone,
      email: guest.email,
      address: guest.address,
      nationality: guest.nationality,
      idType: guest.idType,
      idNumber: guest.idNumber,
      dateOfBirth: guest.dateOfBirth
        ? guest.dateOfBirth.toISOString()
        : null,
      notes: guest.notes,
      createdAt: guest.createdAt.toISOString(),
      updatedAt: guest.updatedAt.toISOString(),
    };
  }
);

ipcMain.handle(
  "guest:update",
  async (
    _event,
    data: {
      id: string;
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
  ) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Please configure the business information first."
      );
    }

    const firstName = data.firstName.trim();
    const lastName = data.lastName.trim();

    if (!firstName) {
      throw new Error("First name is required.");
    }

    if (!lastName) {
      throw new Error("Last name is required.");
    }

    const existingGuest = await prisma.guest.findFirst({
      where: {
        id: data.id,
        businessId: business.id,
      },
    });

    if (!existingGuest) {
      throw new Error("Guest not found.");
    }

    const guest = await prisma.guest.update({
      where: {
        id: existingGuest.id,
      },
      data: {
        firstName,
        lastName,
        phone: data.phone?.trim() || null,
        email: data.email?.trim() || null,
        address: data.address?.trim() || null,
        nationality: data.nationality?.trim() || null,
        idType: data.idType?.trim() || null,
        idNumber: data.idNumber?.trim() || null,
        dateOfBirth: data.dateOfBirth
          ? new Date(data.dateOfBirth)
          : null,
        notes: data.notes?.trim() || null,
      },
    });

    return {
      id: guest.id,
      firstName: guest.firstName,
      lastName: guest.lastName,
      phone: guest.phone,
      email: guest.email,
      address: guest.address,
      nationality: guest.nationality,
      idType: guest.idType,
      idNumber: guest.idNumber,
      dateOfBirth: guest.dateOfBirth
        ? guest.dateOfBirth.toISOString()
        : null,
      notes: guest.notes,
      createdAt: guest.createdAt.toISOString(),
      updatedAt: guest.updatedAt.toISOString(),
    };
  }
);

ipcMain.handle(
  "guest:delete",
  async (_event, id: string) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Business information has not been configured."
      );
    }

    const guest = await prisma.guest.findFirst({
      where: {
        id,
        businessId: business.id,
      },
      include: {
        _count: {
          select: {
            reservations: true,
            stays: true,
            folios: true,
          },
        },
      },
    });

    if (!guest) {
      throw new Error("Guest not found.");
    }

    if (
      guest._count.reservations > 0 ||
      guest._count.stays > 0 ||
      guest._count.folios > 0
    ) {
      throw new Error(
        "This guest cannot be deleted because they have reservation, stay, or folio records."
      );
    }

    await prisma.guest.delete({
      where: {
        id: guest.id,
      },
    });

    return {
      success: true,
    };
  }
);

ipcMain.handle("reservation:list", async () => {
  const business = await prisma.business.findFirst();

  if (!business) {
    throw new Error(
      "Business information has not been configured."
    );
  }

  const reservations = await prisma.reservation.findMany({
    where: {
      businessId: business.id,
    },
    include: {
      guest: true,
      room: {
        include: {
          roomType: true,
        },
      },
    },
    orderBy: {
      checkInDate: "asc",
    },
  });

  return reservations.map((reservation) => ({
    id: reservation.id,
    confirmationNo: reservation.confirmationNo,

    guest: {
      id: reservation.guest.id,
      firstName: reservation.guest.firstName,
      lastName: reservation.guest.lastName,
      phone: reservation.guest.phone,
      email: reservation.guest.email,
    },

    room: reservation.room
      ? {
          id: reservation.room.id,
          number: reservation.room.number,
          floor: reservation.room.floor,
          status: reservation.room.status,
          roomType: reservation.room.roomType
            ? {
                id: reservation.room.roomType.id,
                name: reservation.room.roomType.name,
                price: Number(
                  reservation.room.roomType.price
                ),
              }
            : null,
        }
      : null,

    checkInDate: reservation.checkInDate.toISOString(),
    checkOutDate: reservation.checkOutDate.toISOString(),

    adults: reservation.adults,
    children: reservation.children,
    status: reservation.status,
    notes: reservation.notes,

    createdAt: reservation.createdAt.toISOString(),
    updatedAt: reservation.updatedAt.toISOString(),
  }));
});


ipcMain.handle(
  "reservation:create",
  async (
    _event,
    data: {
      guestId: string;
      roomId?: string;
      checkInDate: string;
      checkOutDate: string;
      adults?: number;
      children?: number;
      status?: ReservationStatus;
      notes?: string;
    }
  ) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Please configure the business information first."
      );
    }

    if (!data.guestId) {
      throw new Error("Guest is required.");
    }

    const guest = await prisma.guest.findFirst({
      where: {
        id: data.guestId,
        businessId: business.id,
      },
    });

    if (!guest) {
      throw new Error("Selected guest was not found.");
    }

    if (!data.checkInDate || !data.checkOutDate) {
      throw new Error(
        "Check-in and check-out dates are required."
      );
    }

    const checkInDate = new Date(
      `${data.checkInDate}T00:00:00`
    );

    const checkOutDate = new Date(
      `${data.checkOutDate}T00:00:00`
    );

    if (
      Number.isNaN(checkInDate.getTime()) ||
      Number.isNaN(checkOutDate.getTime())
    ) {
      throw new Error("Invalid reservation dates.");
    }

    if (checkOutDate <= checkInDate) {
      throw new Error(
        "Check-out date must be after the check-in date."
      );
    }

    const adults = data.adults ?? 1;
    const children = data.children ?? 0;

    if (adults < 1) {
      throw new Error(
        "At least one adult is required."
      );
    }

    if (children < 0) {
      throw new Error(
        "Children cannot be negative."
      );
    }

    let room = null;

    if (data.roomId) {
      room = await prisma.room.findFirst({
        where: {
          id: data.roomId,
          businessId: business.id,
        },
        include: {
          roomType: true,
        },
      });

      if (!room) {
        throw new Error("Selected room was not found.");
      }

      /*
       * Prevent double-booking.
       *
       * Two reservations overlap when:
       *
       * existing check-in < new check-out
       * AND
       * existing check-out > new check-in
       *
       * Cancelled and no-show reservations do not block
       * the room.
       */
      const conflictingReservation =
        await prisma.reservation.findFirst({
          where: {
            businessId: business.id,
            roomId: room.id,
            status: {
              notIn: [
                ReservationStatus.CANCELLED,
                ReservationStatus.NO_SHOW,
              ],
            },
            checkInDate: {
              lt: checkOutDate,
            },
            checkOutDate: {
              gt: checkInDate,
            },
          },
        });

      if (conflictingReservation) {
        throw new Error(
          `Room ${room.number} is already reserved for part or all of those dates.`
        );
      }

      /*
       * Also prevent a reservation from being created over
       * an active stay.
       */
      const conflictingStay =
        await prisma.stay.findFirst({
          where: {
            businessId: business.id,
            roomId: room.id,
            status: StayStatus.ACTIVE,
          },
        });

      if (conflictingStay) {
        throw new Error(
          `Room ${room.number} currently has an active stay.`
        );
      }
    }

    const requestedStatus =
      data.status ?? ReservationStatus.PENDING;

    if (
      !Object.values(ReservationStatus).includes(
        requestedStatus
      )
    ) {
      throw new Error("Invalid reservation status.");
    }

    /*
     * Generate a readable confirmation number.
     */
    const datePart = data.checkInDate.replaceAll("-", "");

    let confirmationNo = "";

    for (let attempt = 0; attempt < 10; attempt++) {
      const randomPart = Math.random()
        .toString(36)
        .substring(2, 7)
        .toUpperCase();

      const candidate =
        `RES-${datePart}-${randomPart}`;

      const existing =
        await prisma.reservation.findFirst({
          where: {
            businessId: business.id,
            confirmationNo: candidate,
          },
        });

      if (!existing) {
        confirmationNo = candidate;
        break;
      }
    }

    if (!confirmationNo) {
      throw new Error(
        "Unable to generate a unique reservation number."
      );
    }

    const reservation =
      await prisma.reservation.create({
        data: {
          businessId: business.id,
          guestId: guest.id,
          roomId: room?.id ?? null,
          confirmationNo,
          checkInDate,
          checkOutDate,
          adults,
          children,
          status: requestedStatus,
          notes: data.notes?.trim() || null,
        },
        include: {
          guest: true,
          room: {
            include: {
              roomType: true,
            },
          },
        },
      });

    return {
      id: reservation.id,
      confirmationNo: reservation.confirmationNo,

      guest: {
        id: reservation.guest.id,
        firstName: reservation.guest.firstName,
        lastName: reservation.guest.lastName,
        phone: reservation.guest.phone,
        email: reservation.guest.email,
      },

      room: reservation.room
        ? {
            id: reservation.room.id,
            number: reservation.room.number,
            floor: reservation.room.floor,
            status: reservation.room.status,
            roomType: reservation.room.roomType
              ? {
                  id: reservation.room.roomType.id,
                  name: reservation.room.roomType.name,
                  price: Number(
                    reservation.room.roomType.price
                  ),
                }
              : null,
          }
        : null,

      checkInDate:
        reservation.checkInDate.toISOString(),

      checkOutDate:
        reservation.checkOutDate.toISOString(),

      adults: reservation.adults,
      children: reservation.children,
      status: reservation.status,
      notes: reservation.notes,

      createdAt:
        reservation.createdAt.toISOString(),

      updatedAt:
        reservation.updatedAt.toISOString(),
    };
  }
);


ipcMain.handle(
  "reservation:update",
  async (
    _event,
    data: {
      id: string;
      guestId: string;
      roomId?: string;
      checkInDate: string;
      checkOutDate: string;
      adults?: number;
      children?: number;
      status?: ReservationStatus;
      notes?: string;
    }
  ) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Please configure the business information first."
      );
    }

    const existingReservation =
      await prisma.reservation.findFirst({
        where: {
          id: data.id,
          businessId: business.id,
        },
      });

    if (!existingReservation) {
      throw new Error("Reservation not found.");
    }

    /*
     * Once a reservation has resulted in a check-in,
     * its core reservation details should be managed
     * through the Stay module.
     */
    if (
      existingReservation.status ===
        ReservationStatus.CHECKED_IN ||
      existingReservation.status ===
        ReservationStatus.CHECKED_OUT
    ) {
      throw new Error(
        "Checked-in or checked-out reservations cannot be edited."
      );
    }

    const guest = await prisma.guest.findFirst({
      where: {
        id: data.guestId,
        businessId: business.id,
      },
    });

    if (!guest) {
      throw new Error("Selected guest was not found.");
    }

    const checkInDate = new Date(
      `${data.checkInDate}T00:00:00`
    );

    const checkOutDate = new Date(
      `${data.checkOutDate}T00:00:00`
    );

    if (
      Number.isNaN(checkInDate.getTime()) ||
      Number.isNaN(checkOutDate.getTime())
    ) {
      throw new Error("Invalid reservation dates.");
    }

    if (checkOutDate <= checkInDate) {
      throw new Error(
        "Check-out date must be after the check-in date."
      );
    }

    const adults = data.adults ?? 1;
    const children = data.children ?? 0;

    if (adults < 1) {
      throw new Error(
        "At least one adult is required."
      );
    }

    if (children < 0) {
      throw new Error(
        "Children cannot be negative."
      );
    }

    let room = null;

    if (data.roomId) {
      room = await prisma.room.findFirst({
        where: {
          id: data.roomId,
          businessId: business.id,
        },
        include: {
          roomType: true,
        },
      });

      if (!room) {
        throw new Error("Selected room was not found.");
      }

      /*
       * Ignore the reservation currently being edited.
       */
      const conflictingReservation =
        await prisma.reservation.findFirst({
          where: {
            businessId: business.id,
            roomId: room.id,
            id: {
              not: existingReservation.id,
            },
            status: {
              notIn: [
                ReservationStatus.CANCELLED,
                ReservationStatus.NO_SHOW,
              ],
            },
            checkInDate: {
              lt: checkOutDate,
            },
            checkOutDate: {
              gt: checkInDate,
            },
          },
        });

      if (conflictingReservation) {
        throw new Error(
          `Room ${room.number} is already reserved for part or all of those dates.`
        );
      }
    }

    const requestedStatus =
      data.status ?? existingReservation.status;

    if (
      !Object.values(ReservationStatus).includes(
        requestedStatus
      )
    ) {
      throw new Error("Invalid reservation status.");
    }

    const reservation =
      await prisma.reservation.update({
        where: {
          id: existingReservation.id,
        },
        data: {
          guestId: guest.id,
          roomId: room?.id ?? null,
          checkInDate,
          checkOutDate,
          adults,
          children,
          status: requestedStatus,
          notes: data.notes?.trim() || null,
        },
        include: {
          guest: true,
          room: {
            include: {
              roomType: true,
            },
          },
        },
      });

    return {
      id: reservation.id,
      confirmationNo: reservation.confirmationNo,

      guest: {
        id: reservation.guest.id,
        firstName: reservation.guest.firstName,
        lastName: reservation.guest.lastName,
        phone: reservation.guest.phone,
        email: reservation.guest.email,
      },

      room: reservation.room
        ? {
            id: reservation.room.id,
            number: reservation.room.number,
            floor: reservation.room.floor,
            status: reservation.room.status,
            roomType: reservation.room.roomType
              ? {
                  id: reservation.room.roomType.id,
                  name: reservation.room.roomType.name,
                  price: Number(
                    reservation.room.roomType.price
                  ),
                }
              : null,
          }
        : null,

      checkInDate:
        reservation.checkInDate.toISOString(),

      checkOutDate:
        reservation.checkOutDate.toISOString(),

      adults: reservation.adults,
      children: reservation.children,
      status: reservation.status,
      notes: reservation.notes,

      createdAt:
        reservation.createdAt.toISOString(),

      updatedAt:
        reservation.updatedAt.toISOString(),
    };
  }
);


ipcMain.handle(
  "reservation:cancel",
  async (_event, id: string) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Business information has not been configured."
      );
    }

    const reservation =
      await prisma.reservation.findFirst({
        where: {
          id,
          businessId: business.id,
        },
      });

    if (!reservation) {
      throw new Error("Reservation not found.");
    }

    if (
      reservation.status ===
      ReservationStatus.CHECKED_IN
    ) {
      throw new Error(
        "A checked-in reservation cannot be cancelled. Check the guest out through the Stay module."
      );
    }

    if (
      reservation.status ===
        ReservationStatus.CHECKED_OUT ||
      reservation.status ===
        ReservationStatus.CANCELLED
    ) {
      throw new Error(
        "This reservation cannot be cancelled."
      );
    }

    const updatedReservation =
      await prisma.reservation.update({
        where: {
          id: reservation.id,
        },
        data: {
          status: ReservationStatus.CANCELLED,
        },
      });

    return {
      success: true,
      id: updatedReservation.id,
      status: updatedReservation.status,
    };
  }
);

ipcMain.handle(
  "reservation:check-in",
  async (
    _event,
    data: {
      id: string;
    }
  ) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Business information has not been configured."
      );
    }

    const reservation = await prisma.reservation.findFirst({
      where: {
        id: data.id,
        businessId: business.id,
      },
      include: {
        guest: true,
        room: true,
        stay: true,
      },
    });

    if (!reservation) {
      throw new Error("Reservation not found.");
    }

    if (
      reservation.status === ReservationStatus.CANCELLED
    ) {
      throw new Error(
        "A cancelled reservation cannot be checked in."
      );
    }

    if (
      reservation.status === ReservationStatus.CHECKED_IN
    ) {
      throw new Error(
        "This reservation has already been checked in."
      );
    }

    if (
      reservation.status === ReservationStatus.CHECKED_OUT
    ) {
      throw new Error(
        "This reservation has already been checked out."
      );
    }

    if (!reservation.roomId || !reservation.room) {
      throw new Error(
        "A room must be assigned before checking in."
      );
    }

    if (reservation.stay) {
      throw new Error(
        "This reservation already has an active stay record."
      );
    }

    const room = reservation.room;

    if (
      room.status === "MAINTENANCE" ||
      room.status === "OUT_OF_ORDER"
    ) {
      throw new Error(
        `Room ${room.number} is not available for check-in.`
      );
    }

    const activeStay = await prisma.stay.findFirst({
      where: {
        businessId: business.id,
        roomId: room.id,
        status: StayStatus.ACTIVE,
      },
    });

    if (activeStay) {
      throw new Error(
        `Room ${room.number} currently has an active stay.`
      );
    }

    const result = await prisma.$transaction(
      async (tx) => {
        const stay = await tx.stay.create({
          data: {
            businessId: business.id,
            guestId: reservation.guestId,
            roomId: room.id,
            reservationId: reservation.id,
            checkInAt: new Date(),
            expectedOutAt: reservation.checkOutDate,
            status: StayStatus.ACTIVE,
            adults: reservation.adults,
            children: reservation.children,
            notes: reservation.notes,
          },
          include: {
            guest: true,
            room: {
              include: {
                roomType: true,
              },
            },
            reservation: true,
          },
        });

        await tx.reservation.update({
          where: {
            id: reservation.id,
          },
          data: {
            status: ReservationStatus.CHECKED_IN,
          },
        });

        await tx.room.update({
          where: {
            id: room.id,
          },
          data: {
            status: "OCCUPIED",
          },
        });

        return stay;
      }
    );

    return {
      id: result.id,
      businessId: result.businessId,
      guestId: result.guestId,
      roomId: result.roomId,
      reservationId: result.reservationId,
      checkInAt: result.checkInAt.toISOString(),
      expectedOutAt: result.expectedOutAt.toISOString(),
      checkOutAt: result.checkOutAt
        ? result.checkOutAt.toISOString()
        : null,
      status: result.status,
      adults: result.adults,
      children: result.children,
      notes: result.notes,
      guest: {
        id: result.guest.id,
        firstName: result.guest.firstName,
        lastName: result.guest.lastName,
        phone: result.guest.phone,
        email: result.guest.email,
      },
      room: {
        id: result.room.id,
        number: result.room.number,
        floor: result.room.floor,
        status: result.room.status,
        roomType: {
          id: result.room.roomType.id,
          name: result.room.roomType.name,
          price: Number(result.room.roomType.price),
        },
      },
    };
  }
);

ipcMain.handle("stay:list", async () => {
  const business = await prisma.business.findFirst();

  if (!business) {
    throw new Error(
      "Business information has not been configured."
    );
  }

  const stays = await prisma.stay.findMany({
    where: {
      businessId: business.id,
      status: StayStatus.ACTIVE,
    },
    include: {
      guest: true,
      room: {
        include: {
          roomType: true,
        },
      },
      reservation: true,
    },
    orderBy: {
      checkInAt: "desc",
    },
  });

  return stays.map((stay) => ({
    id: stay.id,
    businessId: stay.businessId,
    guestId: stay.guestId,
    roomId: stay.roomId,
    reservationId: stay.reservationId,

    checkInAt: stay.checkInAt.toISOString(),
    expectedOutAt: stay.expectedOutAt.toISOString(),
    checkOutAt: stay.checkOutAt
      ? stay.checkOutAt.toISOString()
      : null,

    status: stay.status,
    adults: stay.adults,
    children: stay.children,
    notes: stay.notes,

    guest: {
      id: stay.guest.id,
      firstName: stay.guest.firstName,
      lastName: stay.guest.lastName,
      phone: stay.guest.phone,
      email: stay.guest.email,
    },

    room: {
      id: stay.room.id,
      number: stay.room.number,
      floor: stay.room.floor,
      status: stay.room.status,

      roomType: {
        id: stay.room.roomType.id,
        name: stay.room.roomType.name,
        price: Number(stay.room.roomType.price),
      },
    },

    reservation: stay.reservation
      ? {
          id: stay.reservation.id,
          confirmationNo: stay.reservation.confirmationNo,
        }
      : null,
  }));
});

ipcMain.handle(
  "stay:check-out",
  async (
    _event,
    data: {
      id: string;
    }
  ) => {
    const business = await prisma.business.findFirst();

    if (!business) {
      throw new Error(
        "Business information has not been configured."
      );
    }

    const stay = await prisma.stay.findFirst({
      where: {
        id: data.id,
        businessId: business.id,
      },
      include: {
        guest: true,
        room: {
          include: {
            roomType: true,
          },
        },
        reservation: true,
      },
    });

    if (!stay) {
      throw new Error("Stay not found.");
    }

    if (stay.status !== StayStatus.ACTIVE) {
      throw new Error(
        "This guest is no longer checked in."
      );
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedStay = await tx.stay.update({
        where: {
          id: stay.id,
        },
        data: {
          status: StayStatus.CHECKED_OUT,
          checkOutAt: new Date(),
        },
        include: {
          guest: true,
          room: {
            include: {
              roomType: true,
            },
          },
          reservation: true,
        },
      });

      await tx.room.update({
        where: {
          id: stay.roomId,
        },
        data: {
          status: "AVAILABLE",
        },
      });

      if (stay.reservationId) {
        await tx.reservation.update({
          where: {
            id: stay.reservationId,
          },
          data: {
            status: ReservationStatus.CHECKED_OUT,
          },
        });
      }

      return updatedStay;
    });

    return {
      id: result.id,
      businessId: result.businessId,
      guestId: result.guestId,
      roomId: result.roomId,
      reservationId: result.reservationId,

      checkInAt: result.checkInAt.toISOString(),
      expectedOutAt: result.expectedOutAt.toISOString(),
      checkOutAt: result.checkOutAt
        ? result.checkOutAt.toISOString()
        : null,

      status: result.status,
      adults: result.adults,
      children: result.children,
      notes: result.notes,

      guest: {
        id: result.guest.id,
        firstName: result.guest.firstName,
        lastName: result.guest.lastName,
        phone: result.guest.phone,
        email: result.guest.email,
      },

      room: {
        id: result.room.id,
        number: result.room.number,
        floor: result.room.floor,
        status: "AVAILABLE",

        roomType: {
          id: result.room.roomType.id,
          name: result.room.roomType.name,
          price: Number(result.room.roomType.price),
        },
      },

      reservation: result.reservation
        ? {
            id: result.reservation.id,
            confirmationNo:
              result.reservation.confirmationNo,
          }
        : null,
    };
  }
);