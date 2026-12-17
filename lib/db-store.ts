import { prisma } from "./prisma";

// Fast timeout wrapper — if Prisma doesn't respond in 500ms, fall back to mock data
function withTimeout<T>(promise: Promise<T>, ms = 500): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error("DB_TIMEOUT")), ms)
    ),
  ]);
}


export interface ShowSchedule {
  id: string;
  date: string;
  startTime: string;
  endTime: string;
  sessionName: string;
  hallName?: string;
  status?: "AVAILABLE" | "ALMOST_FULL" | "SOLD_OUT";
}

export interface VenueData {
  id: string;
  name: string;
  slug: string;
  city: string;
  province: string;
  address: string;
  capacity: number;
  description: string;
  facilities: string[];
  image: string;
  mapUrl: string;
  phone?: string;
}

export interface TheaterGenre {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export const THEATER_GENRES: TheaterGenre[] = [
  { id: "ALL", name: "Semua Genre", icon: "🎭", description: "Seluruh kategori seni panggung teater" },
  { id: "Tragedi", name: "Tragedi", icon: "🥀", description: "Drama emosional penuh intrik, konflik batin, & pengorbanan" },
  { id: "Musikal", name: "Musikal", icon: "🎵", description: "Pentas megah bertutur lewat tembang, tari, & orkestrasi" },
  { id: "Komedi & Satir", name: "Komedi & Satir", icon: "😄", description: "Banyolan cerdas panggung, guyonan seni, & kritik sosial jenaka" },
  { id: "Sastra Klasik", name: "Sastra Klasik", icon: "📜", description: "Adaptasi epos agung, pujangga klasik, & naskah sastra abadi" },
  { id: "Kontemporer", name: "Kontemporer", icon: "✨", description: "Eksplorasi gerak visual modern, simbolik, & teatrikal eksperimental" },
  { id: "Folklor & Tradisional", name: "Folklor & Tradisional", icon: "🌾", description: "Warisan budaya rakyat, cerita legenda daerah, & seni tutur Nusantara" },
  { id: "Monolog", name: "Monolog", icon: "🎙️", description: "Pementasan teatrikal solo dengan kedalaman karakter tunggal" },
];

export interface ShowData {
  id: string;
  title: string;
  slug: string;
  description: string;
  poster: string;
  location: string;
  city?: string;
  genre?: string;
  venueId?: string;
  venueName?: string;
  address?: string;
  schedules?: ShowSchedule[];
  date: string;
  startTime: string;
  endTime: string;
  regularPrice: number;
  vipPrice: number;
  rows: number;
  seatsPerRow: number;
  vipSeats: number;
  status: "DRAFT" | "PUBLISHED" | "CANCELLED";
  organizerId?: string;
  organizerName?: string;
}

export interface SeatData {
  id: string;
  showId: string;
  seatNumber: string;
  rowLabel: string;
  seatIndex: number;
  type: "REGULAR" | "VIP";
  price: number;
  status: "AVAILABLE" | "HELD" | "SOLD";
  heldBy?: string;
  heldByName?: string;
  heldAt?: number;
  heldExpiresAt?: number;
}

export type PaymentMethodType = "QRIS" | "BANK_TRANSFER" | "EWALLET" | "PAY_ON_SITE";

export interface PaymentSettings {
  qris: {
    enabled: boolean;
    merchantName: string;
    nmid: string;
    fee: number;
    instructions: string;
  };
  bankTransfer: {
    enabled: boolean;
    banks: {
      id: string;
      code: string;
      name: string;
      accountNumber: string;
      accountName: string;
    }[];
    instructions: string;
  };
  ewallet: {
    enabled: boolean;
    wallets: {
      id: string;
      code: string;
      name: string;
      number: string;
      accountName: string;
    }[];
    instructions: string;
  };
  payOnSite: {
    enabled: boolean;
    surchargeType: "FIXED" | "PERCENTAGE";
    surchargeAmount: number; // e.g. 15000 per ticket or 15%
    instructions: string;
    venueCounterName: string;
  };
}

export interface OrderData {
  id: string;
  orderNumber: string;
  userId: string;
  showId: string;
  totalAmount: number;
  baseAmount?: number;
  onSiteSurcharge?: number;
  paymentMethod?: PaymentMethodType;
  paymentDetails?: {
    bank?: string;
    vaNumber?: string;
    ewallet?: string;
    ewalletNumber?: string;
    paidAt?: string;
    onSiteNote?: string;
  };
  status: "PENDING" | "PAID" | "FAILED" | "EXPIRED" | "CANCELLED" | "ON_SITE_PENDING";
  snapToken?: string;
  snapRedirectUrl?: string;
  expiresAt?: string;
  createdAt: string;
  userName?: string;
  userEmail?: string;
  showTitle?: string;
  items: {
    id: string;
    seatId: string;
    seatNumber: string;
    seatType: "REGULAR" | "VIP";
    price: number;
  }[];
}

export interface TicketData {
  id: string;
  ticketCode: string;
  orderId: string;
  userId: string;
  showId: string;
  seatId: string;
  seatNumber: string;
  seatType: "REGULAR" | "VIP";
  status: "VALID" | "USED" | "CANCELLED";
  paymentMethod?: PaymentMethodType;
  paymentStatus?: "PAID" | "ON_SITE_UNPAID" | "ON_SITE_PAID";
  onSiteAmountDue?: number;
  qrCodeUrl?: string;
  createdAt: string;
  scannedAt?: string;
  scannedBy?: string;
  showTitle?: string;
  showDate?: string;
  showTime?: string;
  showLocation?: string;
  userName?: string;
  userEmail?: string;
}

export interface UserData {
  id: string;
  name: string;
  email: string;
  role: "USER" | "ADMIN" | "ORGANIZER";
  organizationName?: string;
  image?: string;
  phone?: string;
  password?: string;
  createdAt: string;
}

// Initial Mock Datastore
const INITIAL_USERS: UserData[] = [
  {
    id: "usr_admin",
    name: "Admin Theaterly",
    email: "admin@theaterly.com",
    role: "ADMIN",
    password: "admin123",
    phone: "081234567890",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Admin",
    createdAt: new Date().toISOString(),
  },
  {
    id: "usr_organizer",
    name: "Sanggar Teater Garajas",
    email: "organizer@theaterly.com",
    role: "ORGANIZER",
    organizationName: "Komunitas Seni Teater Garajas",
    password: "organizer123",
    phone: "081345678901",
    image: "https://api.dicebear.com/7.x/identicon/svg?seed=GarajasTeater",
    createdAt: new Date().toISOString(),
  },
  {
    id: "usr_demo",
    name: "Customer Theaterly",
    email: "user@theaterly.com",
    role: "USER",
    password: "password123",
    phone: "089876543210",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=User",
    createdAt: new Date().toISOString(),
  },
];

export const INITIAL_VENUES: VenueData[] = [
  {
    id: "venue_dkc",
    name: "Gedung Dewan Kesenian Cianjur (DKC)",
    slug: "dewan-kesenian-cianjur",
    city: "Cianjur",
    province: "Jawa Barat",
    address: "Jl. Siliwangi No. 42 (Kompleks Kebudayaan Pamoyanan), Kec. Cianjur, Kabupaten Cianjur, Jawa Barat 43211",
    capacity: 350,
    description: "Pusat denyut kesenian panggung dan teater kebanggaan masyarakat Cianjur. Dilengkapi panggung proscenium berstandar pertunjukan seni, tata suara modern, serta ruang pementasan intim yang memanjakan penonton drama panggung, seni maenpo, dan tari teater Pasundan.",
    facilities: [
      "Panggung Proscenium Teatrikal",
      "Tata Suara Akustik Dolby",
      "Lampu Panggung LED & Spotlight",
      "Ruang Rias & Ganti Aktor",
      "Full AC Sejuk",
      "Musholla & Area Parkir",
      "Akses Mudah dari Alun-Alun Cianjur",
    ],
    image: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop",
    mapUrl: "https://maps.google.com/?q=Dewan+Kesenian+Cianjur",
    phone: "+62 263 261890",
  },
  {
    id: "venue_gkj",
    name: "Gedung Kesenian Jakarta (GKJ)",
    slug: "gedung-kesenian-jakarta",
    city: "Jakarta",
    province: "DKI Jakarta",
    address: "Jl. Gedung Kesenian No. 1, Pasar Baru, Sawah Besar, Jakarta Pusat 10710",
    capacity: 475,
    description: "Gedung pertunjukan bersejarah bernilai arsitektur neo-renaisans megah di Pasar Baru Jakarta Pusat. Rumah bagi pementasan drama klasik, sandiwara panggung bergengsi, dan konser orkestra teater.",
    facilities: [
      "Akustik Alami Bertaraf Internasional",
      "Balkon Penonton Klasik",
      "Panggung Kayu Jati Spesial",
      "Lounge VIP & Foyer Megah",
      "Full AC & Parkir Khusus",
    ],
    image: "https://images.unsplash.com/photo-1469488865564-c2de10f69f96?q=80&w=1200&auto=format&fit=crop",
    mapUrl: "https://maps.google.com/?q=Gedung+Kesenian+Jakarta",
    phone: "+62 21 3808283",
  },
  {
    id: "venue_tim",
    name: "Graha Bhakti Budaya (Taman Ismail Marzuki)",
    slug: "taman-ismail-marzuki",
    city: "Jakarta",
    province: "DKI Jakarta",
    address: "Jl. Cikini Raya No. 73, Cikini, Menteng, Jakarta Pusat 10330",
    capacity: 800,
    description: "Teater modern berskala internasional di pusat kebudayaan ibu kota Cikini. Mengusung teknologi tata panggung mutakhir untuk drama musikal megah dan festival teater kontemporer.",
    facilities: [
      "Panggung Hidrolik Modern",
      "Tata Suara Digital Surround 3D",
      "Fly Tower Canggih",
      "Kapasitas 800 Kursi Premium",
      "Akses Ramah Disabilitas",
      "Kafe Seni & Galeri Cikini",
    ],
    image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?q=80&w=1200&auto=format&fit=crop",
    mapUrl: "https://maps.google.com/?q=Taman+Ismail+Marzuki",
    phone: "+62 21 31937325",
  },
  {
    id: "venue_dago",
    name: "Teater Tertutup Dago Tea House",
    slug: "dago-tea-house-bandung",
    city: "Bandung",
    province: "Jawa Barat",
    address: "Jl. Bukit Dago Selatan No. 53B, Dago, Coblong, Kota Bandung 40135",
    capacity: 500,
    description: "Pusat Taman Budaya Jawa Barat di perbukitan Dago yang sejuk. Teater tertutup ini menjadi panggung utama karya dramawan ternama Bandung dan komunitas teater tatar Sunda.",
    facilities: [
      "Suasana Perbukitan Dago",
      "Panggung Pementasan Luas",
      "Tata Cahaya Teatrikal",
      "Ruang Tunggu Pemeran",
      "Amfiteater Terbuka Penunjang",
    ],
    image: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?q=80&w=1200&auto=format&fit=crop",
    mapUrl: "https://maps.google.com/?q=Dago+Tea+House+Bandung",
    phone: "+62 22 2505295",
  },
  {
    id: "venue_tby",
    name: "Concert Hall Taman Budaya Yogyakarta (TBY)",
    slug: "taman-budaya-yogyakarta",
    city: "Yogyakarta",
    province: "DI Yogyakarta",
    address: "Jl. Sriwedani No. 1, Ngupasan, Gondomanan, Kota Yogyakarta 55122",
    capacity: 600,
    description: "Ruang ekspresi seni pertunjukan legendaris di Kota Gudeg. Menampilkan drama panggung realis, sendratari sastra, hingga lakon ketoprak kontemporer istimewa.",
    facilities: [
      "Aula Akustik Teater",
      "Panggung Luas Berkapasitas 600 Kursi",
      "Pencahayaan LED Mutakhir",
      "Galeri Pameran Pendukung",
      "Parkir Luas Dekat Malioboro",
    ],
    image: "https://images.unsplash.com/photo-1503095396549-807759245b35?q=80&w=1200&auto=format&fit=crop",
    mapUrl: "https://maps.google.com/?q=Taman+Budaya+Yogyakarta",
    phone: "+62 274 523512",
  },
  {
    id: "venue_surabaya",
    name: "Gedung Kesenian Cak Durasim (Balai Pemuda)",
    slug: "gedung-cak-durasim-surabaya",
    city: "Surabaya",
    province: "Jawa Timur",
    address: "Jl. Genteng Kali No. 85, Genteng, Kota Surabaya, Jawa Timur 60275",
    capacity: 450,
    description: "Gedung kesenian bersejarah di Jawa Timur yang dinamai dari pejuang ludruk legendaris Cak Durasim. Panggung utama karya drama sastra panggung dan festival ludruk Jawa Timuran.",
    facilities: [
      "Panggung Proscenium Khas",
      "Tata Suara & Lampu Panggung Penuh",
      "Full AC",
      "Kantin Seniman & Musholla",
      "Lokasi Strategis Pusat Kota",
    ],
    image: "https://images.unsplash.com/photo-1524368535928-5b5e00ddc76b?q=80&w=1200&auto=format&fit=crop",
    mapUrl: "https://maps.google.com/?q=Gedung+Cak+Durasim+Surabaya",
    phone: "+62 31 5342128",
  },
];

const INITIAL_SHOWS: ShowData[] = [
  {
    id: "show_cianjur",
    title: "Kidung Pasundan: Kidung Cinta dari Cianjur",
    slug: "kidung-pasundan-cianjur",
    description: "Sebuah drama panggung musikal kolosal persembahan seniman tanah Cianjur yang memadukan keindahan tembang Cianjuran, estetika gerak seni silat Maenpo, dan kisah perjuangan cinta sejati di lereng Gunung Gede Pangrango.",
    poster: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?q=80&w=1200&auto=format&fit=crop",
    location: "Dewan Kesenian Cianjur, Pamoyanan",
    city: "Cianjur",
    genre: "Folklor & Tradisional",
    venueId: "venue_dkc",
    venueName: "Gedung Dewan Kesenian Cianjur (DKC)",
    address: "Jl. Siliwangi No. 42, Pamoyanan, Kec. Cianjur, Kabupaten Cianjur",
    date: "2026-10-10T15:30:00.000Z",
    startTime: "15:30",
    endTime: "18:00",
    regularPrice: 45000,
    vipPrice: 90000,
    rows: 4,
    seatsPerRow: 6,
    vipSeats: 5,
    status: "PUBLISHED",
    organizerId: "usr_organizer",
    organizerName: "Komunitas Seni Teater Garajas",
    schedules: [
      {
        id: "sch_cjr_1",
        date: "2026-10-10",
        startTime: "15:30",
        endTime: "18:00",
        sessionName: "Sesi Sore (Matinée)",
        hallName: "Panggung Utama DKC",
        status: "AVAILABLE",
      },
      {
        id: "sch_cjr_2",
        date: "2026-10-10",
        startTime: "19:30",
        endTime: "22:00",
        sessionName: "Sesi Malam (Gala Premiere)",
        hallName: "Panggung Utama DKC",
        status: "AVAILABLE",
      },
      {
        id: "sch_cjr_3",
        date: "2026-10-11",
        startTime: "19:30",
        endTime: "22:00",
        sessionName: "Sesi Malam Penutup",
        hallName: "Panggung Utama DKC",
        status: "AVAILABLE",
      },
    ],
  },
  {
    id: "show_1",
    title: "Malam Terakhir",
    slug: "malam-terakhir",
    description: "Sebuah pertunjukan teater bergenre drama tragedi tentang perjuangan rasa cinta dan pengorbanan di era kemerdekaan.",
    poster: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?q=80&w=1200&auto=format&fit=crop",
    location: "Gedung Kesenian Jakarta, Pasar Baru",
    city: "Jakarta",
    genre: "Tragedi",
    venueId: "venue_gkj",
    venueName: "Gedung Kesenian Jakarta (GKJ)",
    address: "Jl. Gedung Kesenian No. 1, Pasar Baru, Jakarta Pusat",
    date: "2026-09-20T19:00:00.000Z",
    startTime: "19:00",
    endTime: "21:30",
    regularPrice: 50000,
    vipPrice: 100000,
    rows: 4,
    seatsPerRow: 6,
    vipSeats: 5,
    status: "PUBLISHED",
    organizerId: "usr_organizer",
    organizerName: "Komunitas Seni Teater Garajas",
    schedules: [
      {
        id: "sch_gkj_1",
        date: "2026-09-20",
        startTime: "14:00",
        endTime: "16:30",
        sessionName: "Sesi Siang (Matinée)",
        hallName: "Hall Utama GKJ",
        status: "AVAILABLE",
      },
      {
        id: "sch_gkj_2",
        date: "2026-09-20",
        startTime: "19:00",
        endTime: "21:30",
        sessionName: "Sesi Malam (Prime Show)",
        hallName: "Hall Utama GKJ",
        status: "AVAILABLE",
      },
    ],
  },
  {
    id: "show_2",
    title: "Sang Pengabdi",
    slug: "sang-pengabdi",
    description: "Drama musikal megah melukiskan kisah keberanian kelompok seniman panggung tanah air mengarungi badai perubahan.",
    poster: "https://images.unsplash.com/photo-1469488865564-c2de10f69f96?q=80&w=1200&auto=format&fit=crop",
    location: "Taman Ismail Marzuki, Jakarta Pusat",
    city: "Jakarta",
    genre: "Musikal",
    venueId: "venue_tim",
    venueName: "Graha Bhakti Budaya (Taman Ismail Marzuki)",
    address: "Jl. Cikini Raya No. 73, Cikini, Menteng, Jakarta Pusat",
    date: "2026-10-05T18:30:00.000Z",
    startTime: "18:30",
    endTime: "21:00",
    regularPrice: 75000,
    vipPrice: 150000,
    rows: 5,
    seatsPerRow: 8,
    vipSeats: 8,
    status: "PUBLISHED",
    schedules: [
      {
        id: "sch_tim_1",
        date: "2026-10-05",
        startTime: "18:30",
        endTime: "21:00",
        sessionName: "Sesi Malam Utama",
        hallName: "Graha Bhakti Budaya Hall A",
        status: "AVAILABLE",
      },
      {
        id: "sch_tim_2",
        date: "2026-10-06",
        startTime: "18:30",
        endTime: "21:00",
        sessionName: "Sesi Malam Kedua",
        hallName: "Graha Bhakti Budaya Hall A",
        status: "AVAILABLE",
      },
    ],
  },
  {
    id: "show_3",
    title: "Bayang-Bayang Senja",
    slug: "bayang-bayang-senja",
    description: "Pertunjukan teater kontemporer yang menggugah emosi mendalam tentang persahabatan dan impian yang sirna.",
    poster: "https://images.unsplash.com/photo-1514306191717-452ec28c7814?q=80&w=1200&auto=format&fit=crop",
    location: "Teater Tertutup Dago Tea House, Bandung",
    city: "Bandung",
    genre: "Kontemporer",
    venueId: "venue_dago",
    venueName: "Teater Tertutup Dago Tea House",
    address: "Jl. Bukit Dago Selatan No. 53B, Dago, Bandung",
    date: "2026-10-18T19:30:00.000Z",
    startTime: "19:30",
    endTime: "22:00",
    regularPrice: 60000,
    vipPrice: 120000,
    rows: 4,
    seatsPerRow: 6,
    vipSeats: 6,
    status: "PUBLISHED",
    schedules: [
      {
        id: "sch_dago_1",
        date: "2026-10-18",
        startTime: "15:00",
        endTime: "17:30",
        sessionName: "Sesi Sore Pasundan",
        hallName: "Teater Arena Dago",
        status: "AVAILABLE",
      },
      {
        id: "sch_dago_2",
        date: "2026-10-18",
        startTime: "19:30",
        endTime: "22:00",
        sessionName: "Sesi Malam Penutup",
        hallName: "Teater Arena Dago",
        status: "AVAILABLE",
      },
    ],
  },
  {
    id: "show_4",
    title: "Kala Rindu Menanti",
    slug: "kala-rindu-menanti",
    description: "Pementasan drama panggung sastra klasik Jawa bercerita tentang penantian panjang seorang pujangga di pesisir Mataram.",
    poster: "https://images.unsplash.com/photo-1503095396549-807759245b35?q=80&w=1200&auto=format&fit=crop",
    location: "Concert Hall Taman Budaya Yogyakarta (TBY)",
    city: "Yogyakarta",
    genre: "Sastra Klasik",
    venueId: "venue_tby",
    venueName: "Concert Hall Taman Budaya Yogyakarta (TBY)",
    address: "Jl. Sriwedani No. 1, Ngupasan, Yogyakarta",
    date: "2026-10-25T19:00:00.000Z",
    startTime: "19:00",
    endTime: "21:30",
    regularPrice: 55000,
    vipPrice: 110000,
    rows: 4,
    seatsPerRow: 6,
    vipSeats: 6,
    status: "PUBLISHED",
    schedules: [
      {
        id: "sch_tby_1",
        date: "2026-10-25",
        startTime: "19:00",
        endTime: "21:30",
        sessionName: "Sesi Malam Utama",
        hallName: "Concert Hall TBY",
        status: "AVAILABLE",
      },
    ],
  },
  {
    id: "show_5",
    title: "Juragan Hajat & Celoteh Kampung",
    slug: "juragan-hajat-celoteh-kampung",
    description: "Pertunjukan teater komedi satire khas daerah yang menggelitik tentang intrik pesta hajatan kampung, penuh tawa, guyonan cerdas, dan refleksi kehidupan bermasyarakat.",
    poster: "https://images.unsplash.com/photo-1517457373958-b7bdd4587205?q=80&w=1200&auto=format&fit=crop",
    location: "Gedung Kesenian Cak Durasim, Surabaya",
    city: "Surabaya",
    genre: "Komedi & Satir",
    venueId: "venue_surabaya",
    venueName: "Gedung Kesenian Cak Durasim (Balai Pemuda)",
    address: "Jl. Genteng Kali No. 85, Genteng, Kota Surabaya",
    date: "2026-11-08T19:30:00.000Z",
    startTime: "19:30",
    endTime: "22:00",
    regularPrice: 40000,
    vipPrice: 85000,
    rows: 4,
    seatsPerRow: 6,
    vipSeats: 6,
    status: "PUBLISHED",
    schedules: [
      {
        id: "sch_sby_1",
        date: "2026-11-08",
        startTime: "19:30",
        endTime: "22:00",
        sessionName: "Sesi Guyon Malam",
        hallName: "Panggung Utama Cak Durasim",
        status: "AVAILABLE",
      },
    ],
  },
  {
    id: "show_6",
    title: "Nafas Terakhir di Ujung Pena",
    slug: "nafas-terakhir-di-ujung-pena",
    description: "Pentas teater monolog karya sutradara ternama yang mengeksplorasi pergulatan batin seorang jurnalis idealis dalam menembus heningnya kebenaran.",
    poster: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?q=80&w=1200&auto=format&fit=crop",
    location: "Teater Kecil, Taman Ismail Marzuki, Jakarta Pusat",
    city: "Jakarta",
    genre: "Monolog",
    venueId: "venue_tim",
    venueName: "Graha Bhakti Budaya (Taman Ismail Marzuki)",
    address: "Jl. Cikini Raya No. 73, Cikini, Menteng, Jakarta Pusat",
    date: "2026-11-20T20:00:00.000Z",
    startTime: "20:00",
    endTime: "21:45",
    regularPrice: 65000,
    vipPrice: 130000,
    rows: 4,
    seatsPerRow: 6,
    vipSeats: 5,
    status: "PUBLISHED",
    schedules: [
      {
        id: "sch_tim_mono_1",
        date: "2026-11-20",
        startTime: "20:00",
        endTime: "21:45",
        sessionName: "Sesi Malam Teater Monolog",
        hallName: "Teater Arena TIM",
        status: "AVAILABLE",
      },
    ],
  },
];

// Helper to generate seat grid for a show
export function generateSeatGrid(show: ShowData): SeatData[] {
  const seats: SeatData[] = [];
  const rowLabels = ["A", "B", "C", "D", "E", "F", "G", "H", "I", "J"];

  // Generate Regular Seats
  for (let r = 0; r < show.rows; r++) {
    const rowLabel = rowLabels[r] || `R${r + 1}`;
    for (let s = 1; s <= show.seatsPerRow; s++) {
      const seatNumber = `${rowLabel}${s}`;
      seats.push({
        id: `seat_${show.id}_${seatNumber}`,
        showId: show.id,
        seatNumber,
        rowLabel,
        seatIndex: s,
        type: "REGULAR",
        price: show.regularPrice,
        status: seatNumber === "A3" || seatNumber === "B2" ? "SOLD" : "AVAILABLE",
      });
    }
  }

  // Generate VIP Seats
  for (let v = 1; v <= show.vipSeats; v++) {
    const seatNumber = `V${v}`;
    seats.push({
      id: `seat_${show.id}_${seatNumber}`,
      showId: show.id,
      seatNumber,
      rowLabel: "VIP",
      seatIndex: v,
      type: "VIP",
      price: show.vipPrice,
      status: v === 2 ? "SOLD" : "AVAILABLE",
    });
  }

  return seats;
}

// In-Memory Data Storage (with fallback capability and global preservation across hot-reloads)
const globalStore = globalThis as unknown as {
  mockUsers?: UserData[];
  mockVenues?: VenueData[];
  mockShows?: ShowData[];
  mockSeats?: Record<string, SeatData[]>;
  mockOrders?: OrderData[];
  mockTickets?: TicketData[];
  mockPaymentSettings?: PaymentSettings;
  seatListeners?: Map<string, Set<(event: SeatEvent) => void>>;
};

export type SeatEventType = "SEATS_UPDATED" | "SEAT_HELD" | "SEAT_RELEASED";

export interface SeatEvent {
  type: SeatEventType;
  showId: string;
  seatId?: string;
  heldBy?: string;
  heldByName?: string;
  expiresAt?: number;
  seats?: SeatData[];
}

const seatListeners: Map<string, Set<(event: SeatEvent) => void>> =
  globalStore.seatListeners || new Map();
globalStore.seatListeners = seatListeners;

export function subscribeToSeats(showId: string, listener: (event: SeatEvent) => void): () => void {
  if (!seatListeners.has(showId)) {
    seatListeners.set(showId, new Set());
  }
  seatListeners.get(showId)!.add(listener);
  return () => {
    const set = seatListeners.get(showId);
    if (set) {
      set.delete(listener);
      if (set.size === 0) {
        seatListeners.delete(showId);
      }
    }
  };
}

export function notifySeatUpdate(showId: string, event: SeatEvent) {
  const listeners = seatListeners.get(showId);
  if (listeners && listeners.size > 0) {
    listeners.forEach((callback) => {
      try {
        callback(event);
      } catch (err) {
        console.error("Error dispatching seat event:", err);
      }
    });
  }
}

export function cleanExpiredHolds(showId: string): boolean {
  const seats = mockSeats[showId];
  if (!seats) return false;
  const now = Date.now();
  let changed = false;
  seats.forEach((seat) => {
    if (seat.status === "HELD" && seat.heldExpiresAt && seat.heldExpiresAt <= now) {
      seat.status = "AVAILABLE";
      delete seat.heldBy;
      delete seat.heldByName;
      delete seat.heldAt;
      delete seat.heldExpiresAt;
      changed = true;
    }
  });
  return changed;
}

let mockUsers = globalStore.mockUsers || [...INITIAL_USERS];
globalStore.mockUsers = mockUsers;
let mockVenues = globalStore.mockVenues || [...INITIAL_VENUES];
globalStore.mockVenues = mockVenues;
let mockShows = globalStore.mockShows || [...INITIAL_SHOWS];
// Synchronize genres and newly added shows into mockShows
mockShows.forEach((s) => {
  const init = INITIAL_SHOWS.find((i) => i.id === s.id);
  if (init?.genre) {
    s.genre = init.genre;
  }
});
INITIAL_SHOWS.forEach((is) => {
  if (!mockShows.some((ms) => ms.id === is.id)) {
    mockShows.push(is);
  }
});
globalStore.mockShows = mockShows;
let mockSeats: Record<string, SeatData[]> = globalStore.mockSeats || {};
globalStore.mockSeats = mockSeats;
const INITIAL_ORDERS: OrderData[] = [
  {
    id: "ord_1001",
    orderNumber: "ORD-2026-1001",
    userId: "usr_demo",
    showId: "show_1",
    totalAmount: 150000,
    status: "PAID",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    userName: "Customer Theaterly",
    userEmail: "user@theaterly.com",
    showTitle: "Malam Terakhir",
    items: [
      { id: "item_1", seatId: "seat_show_1_A3", seatNumber: "A3", seatType: "REGULAR", price: 50000 },
      { id: "item_2", seatId: "seat_show_1_V2", seatNumber: "V2", seatType: "VIP", price: 100000 },
    ],
  },
];

const INITIAL_TICKETS: TicketData[] = [
  {
    id: "tkt_1001",
    ticketCode: "THR-2026-00001",
    orderId: "ord_1001",
    userId: "usr_demo",
    showId: "show_1",
    seatId: "seat_show_1_A3",
    seatNumber: "A3",
    seatType: "REGULAR",
    status: "VALID",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    showTitle: "Malam Terakhir",
    showDate: "2026-09-20T19:00:00.000Z",
    showTime: "19:00",
    showLocation: "Gedung Kesenian Jakarta, Pasar Baru",
    userName: "Customer Theaterly",
  },
  {
    id: "tkt_1002",
    ticketCode: "THR-2026-00002",
    orderId: "ord_1001",
    userId: "usr_demo",
    showId: "show_1",
    seatId: "seat_show_1_V2",
    seatNumber: "V2",
    seatType: "VIP",
    status: "VALID",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    showTitle: "Malam Terakhir",
    showDate: "2026-09-20T19:00:00.000Z",
    showTime: "19:00",
    showLocation: "Gedung Kesenian Jakarta, Pasar Baru",
    userName: "Customer Theaterly",
  },
];

const INITIAL_PAYMENT_SETTINGS: PaymentSettings = {
  qris: {
    enabled: true,
    merchantName: "THEATERLY NUSANTARA",
    nmid: "ID1020304050607",
    fee: 0,
    instructions: "Buka aplikasi m-Banking atau e-Wallet favorit Anda, pilih menu QRIS / Scan, lalu pindai QR code yang tertera.",
  },
  bankTransfer: {
    enabled: true,
    banks: [
      { id: "bca", code: "BCA", name: "Bank Central Asia (BCA)", accountNumber: "82710982341", accountName: "PT THEATERLY INDONESIA" },
      { id: "mandiri", code: "MANDIRI", name: "Bank Mandiri", accountNumber: "1370019283741", accountName: "PT THEATERLY INDONESIA" },
      { id: "bni", code: "BNI", name: "Bank Negara Indonesia (BNI)", accountNumber: "0918237461", accountName: "PT THEATERLY INDONESIA" },
      { id: "bri", code: "BRI", name: "Bank Rakyat Indonesia (BRI)", accountNumber: "034101002345538", accountName: "PT THEATERLY INDONESIA" },
    ],
    instructions: "Transfer sesuai nominal total ke rekening / nomor Virtual Account yang tertera. Pesanan otomatis terverifikasi.",
  },
  ewallet: {
    enabled: true,
    wallets: [
      { id: "gopay", code: "GOPAY", name: "GoPay", number: "081298765432", accountName: "Theaterly Ticketing" },
      { id: "ovo", code: "OVO", name: "OVO", number: "081298765432", accountName: "Theaterly Ticketing" },
      { id: "dana", code: "DANA", name: "DANA", number: "081298765432", accountName: "Theaterly Ticketing" },
      { id: "shopeepay", code: "SHOPEEPAY", name: "ShopeePay", number: "081298765432", accountName: "Theaterly Ticketing" },
    ],
    instructions: "Pastikan saldo e-wallet Anda mencukupi, masukkan nomor tertera atau scan QR untuk menyelesaikan pembayaran.",
  },
  payOnSite: {
    enabled: true,
    surchargeType: "FIXED",
    surchargeAmount: 15000,
    instructions: "Harga tiket bertambah untuk biaya penanganan loket & reservasi kursi on-site. Tunjukkan E-Tiket ke loket venue teater sebelum pertunjukan untuk melunasi pembayaran tunai/debit.",
    venueCounterName: "Loket Utama / Box Office Gedung Kesenian",
  },
};

// ---- All in-memory stores use globalStore to survive hot-reloads ----
let mockOrders: OrderData[] = globalStore.mockOrders || [...INITIAL_ORDERS];
globalStore.mockOrders = mockOrders;
let mockTickets: TicketData[] = globalStore.mockTickets || [...INITIAL_TICKETS];
globalStore.mockTickets = mockTickets;
let mockPaymentSettings: PaymentSettings = globalStore.mockPaymentSettings || { ...INITIAL_PAYMENT_SETTINGS };
globalStore.mockPaymentSettings = mockPaymentSettings;

// Populate seats for initial shows (only if not already populated)
INITIAL_SHOWS.forEach((show) => {
  if (!mockSeats[show.id]) {
    mockSeats[show.id] = generateSeatGrid(show);
  }
});

export const dbStore = {
  // SHOWS
  async getShows(organizerId?: string) {
    try {
      const shows = (await withTimeout(prisma.show.findMany({
        where: organizerId ? { organizerId } : undefined,
        orderBy: { date: "asc" },
      }))) as any[];
      if (shows && shows.length > 0) return shows as unknown as ShowData[];
    } catch {
      // Fallback to in-memory
    }
    // Sync genres, organizer and new shows into mockShows
    mockShows.forEach((s) => {
      const init = INITIAL_SHOWS.find((i) => i.id === s.id);
      if (init?.genre) {
        s.genre = init.genre;
      }
      if (init?.organizerId && !s.organizerId) {
        s.organizerId = init.organizerId;
        s.organizerName = init.organizerName;
      }
    });
    INITIAL_SHOWS.forEach((is) => {
      if (!mockShows.some((ms) => ms.id === is.id)) {
        mockShows.push(is);
        mockSeats[is.id] = generateSeatGrid(is);
      }
    });
    if (organizerId) {
      return mockShows.filter((s) => s.organizerId === organizerId);
    }
    return mockShows;
  },

  async getShowsByOrganizer(organizerId: string) {
    return this.getShows(organizerId);
  },

  async getShowBySlug(slug: string) {
    try {
      const show = await withTimeout(prisma.show.findUnique({ where: { slug } }));
      if (show) return show as unknown as ShowData;
    } catch {
      // Fallback
    }
    const s = mockShows.find((sh) => sh.slug === slug);
    if (s && !s.genre) {
      const init = INITIAL_SHOWS.find((i) => i.id === s.id);
      if (init?.genre) s.genre = init.genre;
    }
    return s || null;
  },

  async getShowById(id: string) {
    try {
      const show = await withTimeout(prisma.show.findUnique({ where: { id } }));
      if (show) return show as unknown as ShowData;
    } catch {
      // Fallback
    }
    const s = mockShows.find((sh) => sh.id === id);
    if (s && !s.genre) {
      const init = INITIAL_SHOWS.find((i) => i.id === s.id);
      if (init?.genre) s.genre = init.genre;
    }
    return s || null;
  },

  // VENUES & LOCATIONS
  async getVenues() {
    return mockVenues;
  },

  async getVenueById(id: string) {
    return mockVenues.find((v) => v.id === id) || null;
  },

  async getVenueBySlug(slug: string) {
    return mockVenues.find((v) => v.slug === slug) || null;
  },

  async getShowsByCity(city: string) {
    const cleanCity = city.trim().toLowerCase();
    return mockShows.filter(
      (s) => (s.city && s.city.toLowerCase() === cleanCity) || s.location.toLowerCase().includes(cleanCity)
    );
  },

  async getShowsByVenue(venueId: string) {
    return mockShows.filter((s) => s.venueId === venueId);
  },

  async createShow(data: Omit<ShowData, "id">) {
    const id = `show_${Date.now()}`;
    const newShow: ShowData = {
      ...data,
      id,
      organizerId: data.organizerId,
      organizerName: data.organizerName,
      schedules:
        data.schedules && data.schedules.length > 0
          ? data.schedules
          : [
              {
                id: `sch_${Date.now()}_1`,
                date: data.date.split("T")[0],
                startTime: data.startTime,
                endTime: data.endTime,
                sessionName: "Sesi Utama",
                hallName: data.location,
                status: "AVAILABLE",
              },
            ],
    };
    mockShows.unshift(newShow);
    mockSeats[id] = generateSeatGrid(newShow);
    try {
      await withTimeout(prisma.show.create({
        data: {
          title: data.title,
          slug: data.slug,
          description: data.description,
          poster: data.poster,
          location: data.location,
          date: new Date(data.date),
          startTime: data.startTime,
          endTime: data.endTime,
          regularPrice: data.regularPrice,
          vipPrice: data.vipPrice,
          rows: data.rows,
          seatsPerRow: data.seatsPerRow,
          vipSeats: data.vipSeats,
          status: data.status,
          organizerId: data.organizerId,
          organizerName: data.organizerName,
        },
      }));
    } catch {
      // Swallowed if DB not connected
    }
    return newShow;
  },

  async updateShow(id: string, data: Partial<ShowData>) {
    const idx = mockShows.findIndex((s) => s.id === id);
    if (idx !== -1) {
      mockShows[idx] = { ...mockShows[idx], ...data };
      if (data.rows || data.seatsPerRow || data.vipSeats) {
        mockSeats[id] = generateSeatGrid(mockShows[idx]);
      }
    }
    return mockShows[idx] || null;
  },

  async deleteShow(id: string) {
    const idx = mockShows.findIndex((s) => s.id === id);
    if (idx !== -1) mockShows.splice(idx, 1);
    delete mockSeats[id];
    return true;
  },

  async getOrganizerDashboardStats(organizerId: string) {
    const shows = await this.getShows(organizerId);
    const showIds = new Set(shows.map((s) => s.id));

    // Get all orders for shows owned by this organizer
    const orders = mockOrders.filter((o) => showIds.has(o.showId));
    const paidOrders = orders.filter(
      (o) => o.status === "PAID" || o.status === "ON_SITE_PENDING"
    );

    // Get all tickets for these shows
    const tickets = mockTickets.filter((t) => showIds.has(t.showId));
    const usedTickets = tickets.filter((t) => t.status === "USED");

    // Gross revenue from valid orders
    const totalRevenue = paidOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);

    // Total seat capacity
    let totalCapacity = 0;
    shows.forEach((s) => {
      totalCapacity += (s.rows || 4) * (s.seatsPerRow || 6);
    });

    const occupancyRate =
      totalCapacity > 0 ? Math.min(100, Math.round((tickets.length / totalCapacity) * 100)) : 0;

    // Show breakdown with stats
    const showsWithStats = shows.map((show) => {
      const showOrders = orders.filter((o) => o.showId === show.id);
      const showTickets = tickets.filter((t) => t.showId === show.id);
      const showRevenue = showOrders
        .filter((o) => o.status === "PAID" || o.status === "ON_SITE_PENDING")
        .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const capacity = (show.rows || 4) * (show.seatsPerRow || 6);

      return {
        ...show,
        ticketsSold: showTickets.length,
        capacity,
        revenue: showRevenue,
        attendeesCount: showOrders.length,
      };
    });

    return {
      totalShows: shows.length,
      totalTicketsSold: tickets.length,
      totalRevenue,
      occupancyRate,
      checkedInTickets: usedTickets.length,
      shows: showsWithStats,
      orders,
      tickets,
    };
  },

  // SEATS
  async getSeatsByShowId(showId: string) {
    if (!mockSeats[showId]) {
      const show = mockShows.find((s) => s.id === showId);
      if (show) mockSeats[showId] = generateSeatGrid(show);
    }
    const changed = cleanExpiredHolds(showId);
    if (changed) {
      notifySeatUpdate(showId, {
        type: "SEATS_UPDATED",
        showId,
        seats: mockSeats[showId] || [],
      });
    }
    return mockSeats[showId] || [];
  },

  async holdSeat(
    showId: string,
    seatId: string,
    userId: string,
    userName?: string,
    durationMs: number = 300000 // 5 menit
  ): Promise<{ success: boolean; seat?: SeatData; error?: string }> {
    cleanExpiredHolds(showId);
    const seats = await this.getSeatsByShowId(showId);
    const seat = seats.find((s) => s.id === seatId);
    if (!seat) {
      return { success: false, error: "Kursi tidak ditemukan" };
    }
    if (seat.status === "SOLD") {
      return { success: false, error: "Kursi ini sudah terjual" };
    }
    // Jika sedang di-hold user lain dan belum kedaluwarsa
    if (seat.status === "HELD" && seat.heldBy && seat.heldBy !== userId) {
      return {
        success: false,
        error: `Kursi sedang dipilih oleh penonton lain (${seat.heldByName || "User Lain"})`,
      };
    }

    const now = Date.now();
    seat.status = "HELD";
    seat.heldBy = userId;
    seat.heldByName = userName || "Penonton";
    seat.heldAt = now;
    seat.heldExpiresAt = now + durationMs;

    notifySeatUpdate(showId, {
      type: "SEATS_UPDATED",
      showId,
      seatId: seat.id,
      heldBy: userId,
      heldByName: seat.heldByName,
      expiresAt: seat.heldExpiresAt,
      seats,
    });

    return { success: true, seat };
  },

  async releaseSeat(showId: string, seatId: string, userId: string): Promise<{ success: boolean; seat?: SeatData; error?: string }> {
    const seats = await this.getSeatsByShowId(showId);
    const seat = seats.find((s) => s.id === seatId);
    if (!seat) {
      return { success: false, error: "Kursi tidak ditemukan" };
    }

    // Hanya pemegang hold yang dapat membatalkan
    if (seat.status === "HELD" && seat.heldBy && seat.heldBy !== userId) {
      return { success: false, error: "Tidak dapat membatalkan kursi yang dipilih pengguna lain" };
    }

    if (seat.status === "HELD") {
      seat.status = "AVAILABLE";
      delete seat.heldBy;
      delete seat.heldByName;
      delete seat.heldAt;
      delete seat.heldExpiresAt;

      notifySeatUpdate(showId, {
        type: "SEATS_UPDATED",
        showId,
        seatId: seat.id,
        seats,
      });
    }

    return { success: true, seat };
  },

  async releaseAllUserSeats(showId: string, userId: string): Promise<boolean> {
    const seats = await this.getSeatsByShowId(showId);
    let changed = false;
    seats.forEach((seat) => {
      if (seat.status === "HELD" && seat.heldBy === userId) {
        seat.status = "AVAILABLE";
        delete seat.heldBy;
        delete seat.heldByName;
        delete seat.heldAt;
        delete seat.heldExpiresAt;
        changed = true;
      }
    });

    if (changed) {
      notifySeatUpdate(showId, {
        type: "SEATS_UPDATED",
        showId,
        seats,
      });
    }
    return changed;
  },

  async updateSeatConfig(showId: string, rows: number, seatsPerRow: number, vipSeats: number, regularPrice: number, vipPrice: number) {
    const show = mockShows.find((s) => s.id === showId);
    if (show) {
      show.rows = rows;
      show.seatsPerRow = seatsPerRow;
      show.vipSeats = vipSeats;
      show.regularPrice = regularPrice;
      show.vipPrice = vipPrice;
      mockSeats[showId] = generateSeatGrid(show);
      notifySeatUpdate(showId, {
        type: "SEATS_UPDATED",
        showId,
        seats: mockSeats[showId],
      });
    }
    return mockSeats[showId] || [];
  },

  // ORDERS
  async createOrder(data: {
    userId: string;
    showId: string;
    seatIds: string[];
    holderId?: string;
    userName?: string;
    userEmail?: string;
  }) {
    const show = await this.getShowById(data.showId);
    if (!show) throw new Error("Show not found");

    const seats = await this.getSeatsByShowId(data.showId);
    const selectedSeats = seats.filter((s) => data.seatIds.includes(s.id));

    if (selectedSeats.length === 0) throw new Error("No seats selected");

    // Check availability: allow AVAILABLE, or HELD if held by the current user or tab session
    const isHeldByCurrent = (heldBy?: string) => {
      if (!heldBy) return false;
      if (data.holderId && heldBy === data.holderId) return true;
      if (data.userId && (heldBy === data.userId || heldBy.startsWith(data.userId + "_"))) return true;
      if (data.holderId && data.holderId.startsWith(heldBy)) return true;
      return false;
    };

    const unavailable = selectedSeats.some(
      (s) => s.status !== "AVAILABLE" && !(s.status === "HELD" && isHeldByCurrent(s.heldBy))
    );
    if (unavailable) throw new Error("Satu atau lebih kursi yang dipilih sudah tidak tersedia atau diambil penonton lain");

    const totalAmount = selectedSeats.reduce((sum, s) => sum + s.price, 0);
    const orderId = `ord_${Date.now()}`;
    const orderNumber = `THR-ORD-${Math.floor(100000 + Math.random() * 900000)}`;

    const lockHolder = data.holderId || data.userId;
    // Mark seats HELD with extended 10-minute hold for checkout completion
    const now = Date.now();
    selectedSeats.forEach((seat) => {
      seat.status = "HELD";
      seat.heldBy = lockHolder;
      seat.heldByName = data.userName || "Customer";
      seat.heldAt = now;
      seat.heldExpiresAt = now + 10 * 60 * 1000;
    });

    notifySeatUpdate(data.showId, {
      type: "SEATS_UPDATED",
      showId: data.showId,
      seats,
    });

    const orderItems = selectedSeats.map((seat) => ({
      id: `item_${seat.id}`,
      seatId: seat.id,
      seatNumber: seat.seatNumber,
      seatType: seat.type,
      price: seat.price,
    }));

    // Clean user ID so it doesn't store tab session suffix in order
    const cleanUserId = data.userId ? data.userId.split("_tab_")[0] : `usr_${Date.now()}`;

    const newOrder: OrderData = {
      id: orderId,
      orderNumber,
      userId: cleanUserId,
      showId: data.showId,
      totalAmount,
      status: "PENDING",
      createdAt: new Date().toISOString(),
      userName: data.userName || "Customer",
      userEmail: data.userEmail || "customer@example.com",
      showTitle: show.title,
      items: orderItems,
    };

    mockOrders.unshift(newOrder);
    return newOrder;
  },

  async getOrderById(orderId: string) {
    return mockOrders.find((o) => o.id === orderId) || null;
  },

  async getOrders() {
    return mockOrders;
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderData["status"],
    paymentInfo?: {
      paymentMethod?: PaymentMethodType;
      totalAmount?: number;
      baseAmount?: number;
      onSiteSurcharge?: number;
      paymentDetails?: Record<string, unknown>;
    }
  ) {
    const order = mockOrders.find((o) => o.id === orderId);
    if (!order) return null;

    order.status = status;
    if (paymentInfo?.paymentMethod) order.paymentMethod = paymentInfo.paymentMethod;
    if (paymentInfo?.totalAmount !== undefined) order.totalAmount = paymentInfo.totalAmount;
    if (paymentInfo?.baseAmount !== undefined) order.baseAmount = paymentInfo.baseAmount;
    if (paymentInfo?.onSiteSurcharge !== undefined) order.onSiteSurcharge = paymentInfo.onSiteSurcharge;
    if (paymentInfo?.paymentDetails) order.paymentDetails = paymentInfo.paymentDetails;

    const seats = mockSeats[order.showId] || [];
    const show = mockShows.find((s) => s.id === order.showId);

    if (status === "PAID" || status === "ON_SITE_PENDING") {
      const isPayOnSite = order.paymentMethod === "PAY_ON_SITE";
      const perTicketSurcharge = (order.onSiteSurcharge || 0) / (order.items.length || 1);

      // Mark seats SOLD and generate tickets
      order.items.forEach((item) => {
        const seat = seats.find((s) => s.id === item.seatId);
        if (seat) {
          seat.status = "SOLD";
          delete seat.heldBy;
          delete seat.heldByName;
          delete seat.heldAt;
          delete seat.heldExpiresAt;
        }

        const ticketTotal = item.price + perTicketSurcharge;

        // Generate Ticket if not existing
        const existingTkt = mockTickets.find((t) => t.orderId === orderId && t.seatId === item.seatId);
        if (!existingTkt) {
          const ticketCode = `THR-${new Date().getFullYear()}-${Math.floor(10000 + Math.random() * 90000)}`;
          const cleanUserId = (order.userId || "usr_guest").split("_tab_")[0];
          mockTickets.unshift({
            id: `tkt_${Date.now()}_${item.seatNumber}`,
            ticketCode,
            orderId: order.id,
            userId: cleanUserId,
            showId: order.showId,
            seatId: item.seatId,
            seatNumber: item.seatNumber,
            seatType: item.seatType,
            status: "VALID",
            paymentMethod: order.paymentMethod || "QRIS",
            paymentStatus: isPayOnSite ? "ON_SITE_UNPAID" : "PAID",
            onSiteAmountDue: isPayOnSite ? ticketTotal : 0,
            createdAt: new Date().toISOString(),
            showTitle: show?.title || order.showTitle,
            showDate: show?.date,
            showTime: show?.startTime,
            showLocation: show?.location,
            userName: order.userName,
            userEmail: order.userEmail,
          });
        }
      });

      notifySeatUpdate(order.showId, {
        type: "SEATS_UPDATED",
        showId: order.showId,
        seats,
      });
    } else if (status === "FAILED" || status === "EXPIRED" || status === "CANCELLED") {
      // Reset seats to AVAILABLE
      order.items.forEach((item) => {
        const seat = seats.find((s) => s.id === item.seatId);
        if (seat && seat.status === "HELD") {
          seat.status = "AVAILABLE";
          delete seat.heldBy;
          delete seat.heldByName;
          delete seat.heldAt;
          delete seat.heldExpiresAt;
        }
      });

      notifySeatUpdate(order.showId, {
        type: "SEATS_UPDATED",
        showId: order.showId,
        seats,
      });
    }

    return order;
  },

  // TICKETS
  async getTicketsByUserId(userId: string, email?: string) {
    const cleanEmail = email?.trim().toLowerCase();
    const cleanUserId = userId ? userId.split("_tab_")[0].trim() : "";

    return mockTickets.filter((t) => {
      const ticketCleanUser = t.userId ? t.userId.split("_tab_")[0].trim() : "";

      // 1. Direct or cleaned userId match
      if (cleanUserId && ticketCleanUser) {
        if (ticketCleanUser === cleanUserId) return true;
        if (t.userId.startsWith(cleanUserId)) return true;
      }

      // 2. Email match directly on ticket
      if (cleanEmail && t.userEmail && t.userEmail.toLowerCase() === cleanEmail) {
        return true;
      }

      // 3. Match via Order data
      const order = mockOrders.find((o) => o.id === t.orderId);
      if (order) {
        const orderCleanUser = order.userId ? order.userId.split("_tab_")[0].trim() : "";
        if (cleanUserId && orderCleanUser && (orderCleanUser === cleanUserId || order.userId.startsWith(cleanUserId))) {
          return true;
        }
        if (cleanEmail && order.userEmail && order.userEmail.toLowerCase() === cleanEmail) {
          return true;
        }
      }

      return false;
    });
  },

  async getAllTickets() {
    return mockTickets;
  },

  async getTicketByCode(ticketCode: string): Promise<TicketData | null> {
    let cleanCode = ticketCode.trim().toUpperCase();
    if (cleanCode.includes("#")) {
      cleanCode = cleanCode.split("#")[0].trim();
    } else if (cleanCode.includes("?")) {
      cleanCode = cleanCode.split("?")[0].trim();
    }
    try {
      const ticket = (await withTimeout(prisma.ticket.findUnique({
        where: { ticketCode: cleanCode },
        include: { show: true, user: true, seat: true },
      }))) as any;
      if (ticket) {
        const mapped: TicketData = {
          id: ticket.id,
          ticketCode: ticket.ticketCode,
          orderId: ticket.orderId,
          userId: ticket.userId,
          showId: ticket.showId,
          seatId: ticket.seatId,
          seatNumber: ticket.seatNumber,
          seatType: ticket.seatType as "REGULAR" | "VIP",
          status: ticket.status as "VALID" | "USED" | "CANCELLED",
          createdAt: ticket.createdAt.toISOString(),
          showTitle: ticket.show.title,
          showDate: ticket.show.date.toISOString(),
          showTime: ticket.show.startTime,
          showLocation: ticket.show.location,
          userName: ticket.user.name || "Customer",
        };
        return mapped;
      }
    } catch {
      // Fallback to in-memory
    }
    return mockTickets.find((t) => t.ticketCode.toUpperCase() === cleanCode) || null;
  },

  async validateAndScanTicket(ticketCode: string, staffName = "Petugas Scanner", expectedShowId?: string) {
    const ticket = await this.getTicketByCode(ticketCode);
    if (!ticket) {
      return {
        success: false,
        reason: "NOT_FOUND",
        message: "Tiket tidak ditemukan di sistem.",
        ticket: null,
      };
    }

    // Check if ticket is for the selected show (if specified)
    const isWrongShow = expectedShowId && ticket.showId !== expectedShowId;

    if (ticket.status === "USED") {
      return {
        success: false,
        reason: "ALREADY_USED",
        message: `Tiket sudah pernah digunakan pada ${ticket.scannedAt ? new Date(ticket.scannedAt).toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit", second: "2-digit" }) : "sebelumnya"}.`,
        ticket,
        isWrongShow,
      };
    }

    if (ticket.status === "CANCELLED") {
      return {
        success: false,
        reason: "CANCELLED",
        message: "Tiket ini telah dibatalkan / tidak sah.",
        ticket,
        isWrongShow,
      };
    }

    // Check if ticket is Bayar di Tempat and still unpaid
    if (ticket.paymentStatus === "ON_SITE_UNPAID") {
      return {
        success: false,
        reason: "ON_SITE_UNPAID",
        message: `PERHATIAN: Tiket ini berstatus BAYAR DI TEMPAT (Belum Lunas)! Pengunjung harus melunasi tagihan tiket sebesar Rp ${(ticket.onSiteAmountDue || 0).toLocaleString("id-ID")} di loket sebelum dipersilakan masuk.`,
        ticket,
        isWrongShow,
      };
    }

    // Mark ticket as USED
    ticket.status = "USED";
    ticket.scannedAt = new Date().toISOString();
    ticket.scannedBy = staffName;

    try {
      await withTimeout(prisma.ticket.update({
        where: { ticketCode: ticket.ticketCode },
        data: { status: "USED" },
      }));
    } catch {
      // Fallback in-memory already updated
    }

    return {
      success: true,
      reason: "VALID",
      message: isWrongShow
        ? `PERINGATAN: Tiket VALID tetapi terjadwal untuk pertunjukan berbeda (${ticket.showTitle})!`
        : "Tiket VALID! Pengunjung dipersilakan masuk ke venue.",
      ticket,
      isWrongShow,
    };
  },

  async settleAndScanTicket(ticketCode: string, staffName = "Petugas Loket/Scanner", expectedShowId?: string) {
    const ticket = await this.getTicketByCode(ticketCode);
    if (!ticket) {
      return {
        success: false,
        reason: "NOT_FOUND",
        message: "Tiket tidak ditemukan di sistem.",
        ticket: null,
      };
    }

    const isWrongShow = expectedShowId && ticket.showId !== expectedShowId;
    ticket.paymentStatus = "ON_SITE_PAID";
    ticket.status = "USED";
    ticket.scannedAt = new Date().toISOString();
    ticket.scannedBy = staffName;

    return {
      success: true,
      reason: "SETTLED_AND_USED",
      message: "Pembayaran loket berhasil dicatat dan tiket berhasil di-check in!",
      ticket,
      isWrongShow,
    };
  },

  async resetTicketStatus(ticketCode: string) {
    const ticket = await this.getTicketByCode(ticketCode);
    if (ticket) {
      ticket.status = "VALID";
      delete ticket.scannedAt;
      delete ticket.scannedBy;

      try {
        await withTimeout(prisma.ticket.update({
          where: { ticketCode: ticket.ticketCode },
          data: { status: "VALID" },
        }));
      } catch {
        // Fallback
      }
      return true;
    }
    return false;
  },

  async getTicketStats(showId?: string) {
    const tickets = showId
      ? mockTickets.filter((t) => t.showId === showId)
      : mockTickets;

    const total = tickets.length;
    const valid = tickets.filter((t) => t.status === "VALID").length;
    const used = tickets.filter((t) => t.status === "USED").length;
    const regularCount = tickets.filter((t) => t.seatType === "REGULAR").length;
    const vipCount = tickets.filter((t) => t.seatType === "VIP").length;

    return {
      total,
      valid,
      used,
      regularCount,
      vipCount,
    };
  },

  // USERS & AUTH
  async getUsers() {
    return mockUsers.map(({ password, ...rest }) => rest);
  },

  async getUserById(userId: string) {
    const user = mockUsers.find((u) => u.id === userId);
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
  },

  async getUserByEmail(email: string) {
    const cleanEmail = email.trim().toLowerCase();
    return mockUsers.find((u) => u.email.toLowerCase() === cleanEmail) || null;
  },

  async authenticateUser(email: string, passwordAttempt: string) {
    const user = await this.getUserByEmail(email);
    if (!user) return null;
    // Check password
    if (user.password && user.password !== passwordAttempt) {
      return null;
    }
    const { password, ...safeUser } = user;
    return safeUser;
  },

  async registerUser(data: {
    name: string;
    email: string;
    password: string;
    phone?: string;
    image?: string;
    role?: "USER" | "ADMIN" | "ORGANIZER";
    organizationName?: string;
  }) {
    const existing = await this.getUserByEmail(data.email);
    if (existing) {
      throw new Error("Email sudah terdaftar. Silakan masuk menggunakan akun tersebut.");
    }

    const newUser: UserData = {
      id: `usr_${Date.now()}`,
      name: data.name.trim(),
      email: data.email.trim().toLowerCase(),
      password: data.password,
      phone: data.phone?.trim() || "",
      role: data.role || "USER",
      organizationName: data.organizationName?.trim() || undefined,
      image:
        data.image ||
        `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(data.name)}`,
      createdAt: new Date().toISOString(),
    };

    mockUsers.unshift(newUser);

    try {
      await withTimeout(prisma.user.create({
        data: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          image: newUser.image,
        },
      }));
    } catch {
      // In-memory fallback is active
    }

    const { password, ...safeUser } = newUser;
    return safeUser;
  },

  async updateUserProfile(
    userId: string,
    updates: {
      name?: string;
      phone?: string;
      image?: string;
      password?: string;
      currentPassword?: string;
      role?: "USER" | "ADMIN" | "ORGANIZER";
      organizationName?: string;
    }
  ) {
    const user = mockUsers.find((u) => u.id === userId);
    if (!user) {
      throw new Error("User tidak ditemukan.");
    }

    // If changing password, verify current password if set
    if (updates.password) {
      if (user.password && updates.currentPassword && user.password !== updates.currentPassword) {
        throw new Error("Kata sandi saat ini salah.");
      }
      user.password = updates.password;
    }

    if (updates.name !== undefined && updates.name.trim()) user.name = updates.name.trim();
    if (updates.phone !== undefined) user.phone = updates.phone.trim();
    if (updates.image !== undefined && updates.image.trim()) user.image = updates.image.trim();
    if (updates.role !== undefined) user.role = updates.role;
    if (updates.organizationName !== undefined) user.organizationName = updates.organizationName.trim();

    try {
      await withTimeout(prisma.user.update({
        where: { id: userId },
        data: {
          name: user.name,
          image: user.image,
        },
      }));
    } catch {
      // In-memory fallback
    }

    const { password, ...safeUser } = user;
    return safeUser;
  },

  async getUserOrdersAndTickets(userId: string, email?: string) {
    const cleanEmail = email?.trim().toLowerCase();
    const cleanUserId = userId ? userId.split("_tab_")[0].trim() : "";

    const orders = mockOrders.filter((o) => {
      const orderCleanUser = o.userId ? o.userId.split("_tab_")[0].trim() : "";
      if (cleanUserId && (orderCleanUser === cleanUserId || o.userId.startsWith(cleanUserId))) return true;
      if (cleanEmail && o.userEmail && o.userEmail.toLowerCase() === cleanEmail) return true;
      return false;
    });

    const tickets = mockTickets.filter((t) => {
      const ticketCleanUser = t.userId ? t.userId.split("_tab_")[0].trim() : "";
      if (cleanUserId && (ticketCleanUser === cleanUserId || t.userId.startsWith(cleanUserId))) return true;
      if (cleanEmail && t.userEmail && t.userEmail.toLowerCase() === cleanEmail) return true;
      if (orders.some((o) => o.id === t.orderId)) return true;
      return false;
    });

    return {
      orders,
      tickets,
    };
  },

  async updateUserRole(userId: string, role: "USER" | "ADMIN" | "ORGANIZER") {
    const user = mockUsers.find((u) => u.id === userId);
    if (user) user.role = role;
    return user || null;
  },

  // PAYMENT SETTINGS (ORGANIZER MANAGEMENT)
  async getPaymentSettings(): Promise<PaymentSettings> {
    return mockPaymentSettings;
  },

  async updatePaymentSettings(settings: Partial<PaymentSettings>): Promise<PaymentSettings> {
    if (settings.qris) Object.assign(mockPaymentSettings.qris, settings.qris);
    if (settings.bankTransfer) Object.assign(mockPaymentSettings.bankTransfer, settings.bankTransfer);
    if (settings.ewallet) Object.assign(mockPaymentSettings.ewallet, settings.ewallet);
    if (settings.payOnSite) Object.assign(mockPaymentSettings.payOnSite, settings.payOnSite);
    return mockPaymentSettings;
  },
};

