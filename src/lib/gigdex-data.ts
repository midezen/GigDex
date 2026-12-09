import campusAsset from "@/assets/campus.webp.asset.json";
import laptopAsset from "@/assets/laptop.webp.asset.json";
import phoneAsset from "@/assets/phone.webp.asset.json";
import headphonesAsset from "@/assets/headphones.webp.asset.json";
import cameraAsset from "@/assets/camera.webp.asset.json";
import adaAsset from "@/assets/ada.webp.asset.json";
import tobiAsset from "@/assets/tobi.webp.asset.json";
import ifeAsset from "@/assets/ife.webp.asset.json";

export const media = {
  campus: campusAsset.url,
  laptop: laptopAsset.url,
  phone: phoneAsset.url,
  headphones: headphonesAsset.url,
  camera: cameraAsset.url,
  ada: adaAsset.url,
  tobi: tobiAsset.url,
  ife: ifeAsset.url,
};

export type ProductCondition = "New" | "Like New" | "Good" | "Fair";

export type Product = {
  id: string;
  title: string;
  price: number;
  category: string;
  condition: ProductCondition;
  sellerId: string;
  seller: string;
  avatar: string;
  department: string;
  location: string;
  rating: number;
  posted: string;
  image: string;
  description: string;
  verified: boolean;
};

export type Service = {
  id: string;
  title: string;
  category: string;
  price: number;
  providerId: string;
  provider: string;
  avatar: string;
  department: string;
  rating: number;
  reviews: number;
  jobs: number;
  delivery: string;
  description: string;
  image: string;
  verified: boolean;
};

export const products: Product[] = [
  {
    id: "thinkpad-t480",
    title: "Lenovo ThinkPad T480 · 16GB RAM",
    price: 210000,
    category: "Laptops & Computers",
    condition: "Good",
    sellerId: "tobi-adebayo",
    seller: "Tobi Adebayo",
    avatar: media.tobi,
    department: "Computer Science",
    location: "Mayfair Gate",
    rating: 4.9,
    posted: "Today",
    image: media.laptop,
    description:
      "A dependable ThinkPad for coursework, coding, and everyday campus use. The battery holds charge well, the keyboard is clean, and the laptop has been reset for its next owner.",
    verified: true,
  },
  {
    id: "iphone-11",
    title: "iPhone 11 · 128GB · Unlocked",
    price: 185000,
    category: "Phones & Accessories",
    condition: "Like New",
    sellerId: "ife-balogun",
    seller: "Ife Balogun",
    avatar: media.ife,
    department: "English",
    location: "Awo Hall area",
    rating: 4.8,
    posted: "Yesterday",
    image: media.phone,
    description:
      "Unlocked 128GB iPhone 11 with a clear display and a healthy battery. Includes a charging cable. Buyer is welcome to inspect the phone before completing an exchange.",
    verified: true,
  },
  {
    id: "wireless-headphones",
    title: "Wireless over-ear headphones",
    price: 38000,
    category: "Electronics",
    condition: "Good",
    sellerId: "ada-oluwaseun",
    seller: "Ada Oluwaseun",
    avatar: media.ada,
    department: "Fine Arts",
    location: "Campus main gate",
    rating: 5,
    posted: "2 days ago",
    image: media.headphones,
    description:
      "Comfortable wireless headphones with clear sound and a foldable design. Great for the library or your commute between lectures.",
    verified: true,
  },
  {
    id: "canon-eos-200d",
    title: "Canon EOS 200D camera kit",
    price: 320000,
    category: "Electronics",
    condition: "Fair",
    sellerId: "tobi-adebayo",
    seller: "Tobi Adebayo",
    avatar: media.tobi,
    department: "Computer Science",
    location: "Mayfair Gate",
    rating: 4.9,
    posted: "3 days ago",
    image: media.camera,
    description:
      "Entry-level DSLR with a kit lens, battery, and charger. It has signs of use but works well for class projects and personal photography.",
    verified: true,
  },
];

export const services: Service[] = [
  {
    id: "brand-identity-kit",
    title: "A polished brand identity for your business",
    category: "Graphics & UI/UX Design",
    price: 12000,
    providerId: "ada-oluwaseun",
    provider: "Ada Oluwaseun",
    avatar: media.ada,
    department: "Fine Arts",
    rating: 5,
    reviews: 28,
    jobs: 42,
    delivery: "3 day delivery",
    description:
      "A thoughtful starter identity for student businesses and campus organisations. Includes a primary logo, a simple colour palette, and social-ready exports.",
    image: media.ada,
    verified: true,
  },
  {
    id: "campus-portrait-session",
    title: "Relaxed portraits for your next big moment",
    category: "Photography & Videography",
    price: 15000,
    providerId: "ife-balogun",
    provider: "Ife Balogun",
    avatar: media.ife,
    department: "English",
    rating: 4.9,
    reviews: 19,
    jobs: 31,
    delivery: "5 day delivery",
    description:
      "A relaxed 45-minute portrait session with edited digital images. We can agree on a public campus location and a time that suits your schedule.",
    image: media.camera,
    verified: true,
  },
  {
    id: "portfolio-web-design",
    title: "A clean portfolio site that gets you noticed",
    category: "Technology & Development",
    price: 35000,
    providerId: "tobi-adebayo",
    provider: "Tobi Adebayo",
    avatar: media.tobi,
    department: "Computer Science",
    rating: 4.8,
    reviews: 16,
    jobs: 24,
    delivery: "7 day delivery",
    description:
      "A responsive portfolio website with a clear introduction, selected projects, and contact details. We will agree on the content and handoff before work begins.",
    image: media.laptop,
    verified: true,
  },
  {
    id: "maths-tutoring",
    title: "One-on-one maths support before exams",
    category: "Tutoring & Academic Support",
    price: 5000,
    providerId: "ife-balogun",
    provider: "Ife Balogun",
    avatar: media.ife,
    department: "English",
    rating: 4.9,
    reviews: 34,
    jobs: 57,
    delivery: "Flexible schedule",
    description:
      "Patient, one-on-one support for foundational maths topics. Share the areas you want to focus on and we will agree on a session plan together.",
    image: media.ife,
    verified: true,
  },
];

export const productCategories = [
  "Electronics",
  "Laptops & Computers",
  "Phones & Accessories",
  "Books & Academic Materials",
  "Fashion",
  "Hostel Essentials",
  "Furniture",
  "Home Appliances",
];

export const serviceCategories = [
  "Technology & Development",
  "Graphics & UI/UX Design",
  "Photography & Videography",
  "Tutoring & Academic Support",
  "Fashion & Beauty",
  "Writing & Editing",
  "Business & Marketing",
  "Lifestyle & Other Services",
];

export const formatNaira = (amount: number) => `₦${amount.toLocaleString("en-NG")}`;

export const pageHead = (title: string, description: string) => ({
  meta: [
    { title },
    { name: "description", content: description },
    { property: "og:title", content: title },
    { property: "og:description", content: description },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary_large_image" },
  ],
});