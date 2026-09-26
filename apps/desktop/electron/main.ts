import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { prisma } from "@opada/database";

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
    throw new Error("Business information has not been configured.");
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