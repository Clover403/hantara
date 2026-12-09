import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

const CATEGORIES = [
  { name: 'Sayuran', slug: 'sayuran' },
  { name: 'Buah-buahan', slug: 'buah-buahan' },
  { name: 'Beras & Biji-bijian', slug: 'beras-biji' },
  { name: 'Umbi-umbian', slug: 'umbi-umbian' },
  { name: 'Rempah-rempah', slug: 'rempah' },
  { name: 'Pupuk', slug: 'pupuk' },
  { name: 'Bibit & Benih', slug: 'bibit' },
  { name: 'Hasil Ternak', slug: 'ternak' },
]

// Real product images from Unsplash (vegetables and fruits)
const PRODUCTS = [
  {
    name: 'Bayam Organik Segar',
    description: 'Bayam organik segar yang dipanen pagi hari langsung dari kebun. Kaya nutrisi dan bebas pestisida kimia.',
    price: 8000,
    unit: 'ikat',
    stock: 200,
    categorySlug: 'sayuran',
    province: 'Jawa Barat',
    city: 'Bandung',
    location: 'Lembang, Bandung',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1576045057995-568f588f82fb?w=600&q=80',
  },
  {
    name: 'Tomat Cherry Merah',
    description: 'Tomat cherry segar berwarna merah cerah, rasa manis asam yang sempurna untuk salad dan masakan.',
    price: 25000,
    unit: 'kg',
    stock: 150,
    categorySlug: 'sayuran',
    province: 'Jawa Timur',
    city: 'Malang',
    location: 'Batu, Malang',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1546094096-0df4bcaaa337?w=600&q=80',
  },
  {
    name: 'Wortel Baby Organik',
    description: 'Wortel baby organik dari dataran tinggi Lembang. Manis, renyah dan kaya beta-karoten.',
    price: 18000,
    unit: 'kg',
    stock: 100,
    categorySlug: 'sayuran',
    province: 'Jawa Barat',
    city: 'Bandung',
    location: 'Lembang, Bandung',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1598170845058-32b9d6a5da37?w=600&q=80',
  },
  {
    name: 'Cabe Merah Keriting',
    description: 'Cabe merah keriting segar berkualitas tinggi dari sentra cabai Brebes. Pedas dan segar.',
    price: 45000,
    unit: 'kg',
    stock: 80,
    categorySlug: 'rempah',
    province: 'Jawa Tengah',
    city: 'Brebes',
    location: 'Brebes',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1588252303782-cb80119abd6d?w=600&q=80',
  },
  {
    name: 'Kangkung Segar',
    description: 'Kangkung segar yang baru dipotong, cocok untuk tumis kangkung terasi yang lezat.',
    price: 5000,
    unit: 'ikat',
    stock: 300,
    categorySlug: 'sayuran',
    province: 'Jawa Barat',
    city: 'Bekasi',
    location: 'Bekasi',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=600&q=80',
  },
  {
    name: 'Brokoli Hijau Segar',
    description: 'Brokoli hijau berkualitas premium, dipanen langsung dari kebun dataran tinggi.',
    price: 20000,
    unit: 'kg',
    stock: 90,
    categorySlug: 'sayuran',
    province: 'Jawa Barat',
    city: 'Bandung',
    location: 'Pangalengan, Bandung',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1459411621453-7b03977f4bfc?w=600&q=80',
  },
  {
    name: 'Mangga Harum Manis',
    description: 'Mangga harum manis dari Probolinggo, manis legit dan harum. Siap makan, tingkat kematangan sempurna.',
    price: 35000,
    unit: 'kg',
    stock: 200,
    categorySlug: 'buah-buahan',
    province: 'Jawa Timur',
    city: 'Probolinggo',
    location: 'Probolinggo',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1553279768-865429fa0078?w=600&q=80',
  },
  {
    name: 'Pisang Cavendish',
    description: 'Pisang cavendish premium, kuning sempurna, manis dan tekstur lembut. Cocok untuk konsumsi langsung.',
    price: 20000,
    unit: 'sisir',
    stock: 150,
    categorySlug: 'buah-buahan',
    province: 'Lampung',
    city: 'Lampung Selatan',
    location: 'Lampung Selatan',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=600&q=80',
  },
  {
    name: 'Semangka Tanpa Biji',
    description: 'Semangka tanpa biji, manis segar, daging merah tebal. Langsung dari kebun petani Indramayu.',
    price: 8000,
    unit: 'kg',
    stock: 500,
    categorySlug: 'buah-buahan',
    province: 'Jawa Barat',
    city: 'Indramayu',
    location: 'Indramayu',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80',
  },
  {
    name: 'Jeruk Siam Pontianak',
    description: 'Jeruk siam asli Pontianak, manis segar dengan aroma khas. Kaya vitamin C.',
    price: 30000,
    unit: 'kg',
    stock: 120,
    categorySlug: 'buah-buahan',
    province: 'Kalimantan Barat',
    city: 'Pontianak',
    location: 'Pontianak',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1582979512210-99b6a53386f9?w=600&q=80',
  },
  {
    name: 'Beras Pandan Wangi Premium',
    description: 'Beras pandan wangi Cianjur kualitas premium. Pulen, wangi, dan cocok untuk nasi sehari-hari.',
    price: 65000,
    unit: 'kg',
    stock: 1000,
    categorySlug: 'beras-biji',
    province: 'Jawa Barat',
    city: 'Cianjur',
    location: 'Cianjur',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1536304929831-ee1ca9d44906?w=600&q=80',
  },
  {
    name: 'Singkong Kuning Manis',
    description: 'Singkong kuning manis dari Lampung, tekstur empuk dan cocok untuk berbagai olahan.',
    price: 12000,
    unit: 'kg',
    stock: 400,
    categorySlug: 'umbi-umbian',
    province: 'Lampung',
    city: 'Lampung Tengah',
    location: 'Lampung Tengah',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1595475207225-428b62bda831?w=600&q=80',
  },
  {
    name: 'Ubi Jalar Ungu',
    description: 'Ubi jalar ungu organik kaya antioksidan. Cocok untuk kolak, kue atau dikukus langsung.',
    price: 15000,
    unit: 'kg',
    stock: 200,
    categorySlug: 'umbi-umbian',
    province: 'Jawa Tengah',
    city: 'Klaten',
    location: 'Klaten',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1589927986089-35812388d1f4?w=600&q=80',
  },
  {
    name: 'Terong Ungu Segar',
    description: 'Terong ungu segar berkualitas, cocok untuk balado terong atau sayur lodeh.',
    price: 12000,
    unit: 'kg',
    stock: 180,
    categorySlug: 'sayuran',
    province: 'Jawa Tengah',
    city: 'Magelang',
    location: 'Magelang',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1613743983303-b3e89f8a2b80?w=600&q=80',
  },
  {
    name: 'Apel Manalagi Malang',
    description: 'Apel manalagi asli Malang, renyah manis dan segar. Langsung dari kebun petani.',
    price: 40000,
    unit: 'kg',
    stock: 160,
    categorySlug: 'buah-buahan',
    province: 'Jawa Timur',
    city: 'Malang',
    location: 'Batu, Malang',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1568702846914-96b305d2aaeb?w=600&q=80',
  },
  {
    name: 'Stroberi Segar',
    description: 'Stroberi segar dari dataran tinggi Ciwidey. Manis asam segar, cocok untuk dessert.',
    price: 55000,
    unit: 'kg',
    stock: 60,
    categorySlug: 'buah-buahan',
    province: 'Jawa Barat',
    city: 'Bandung',
    location: 'Ciwidey, Bandung',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1464965911861-746a04b4bca6?w=600&q=80',
  },
  /// PUPUK PRODUCTS
  {
    name: 'Pupuk Kompos Organik 20kg',
    description: 'Pupuk kompos organik 100% alami hasil fermentasi limbah pertanian. Tinggi unsur hara dan ramah lingkungan.',
    price: 85000,
    unit: 'sak',
    stock: 500,
    categorySlug: 'pupuk',
    province: 'Jawa Barat',
    city: 'Bandung',
    location: 'Lembang, Bandung',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1583219691003-11f9a428e212?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    name: 'NPK Merah 16-16-16',
    description: 'Pupuk NPK seimbang formula merah 16-16-16. Cocok untuk tanaman umum dan hortikultura. Isi 25kg.',
    price: 125000,
    unit: 'sak',
    stock: 300,
    categorySlug: 'pupuk',
    province: 'Jawa Barat',
    city: 'Bandung',
    location: 'Lembang, Bandung',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&q=80',
  },
  {
    name: 'Pupuk Urea 46 Premium',
    description: 'Pupuk urea 46% nitrogen tinggi untuk pertumbuhan tanaman hijau. Kemasan sak 50kg.',
    price: 95000,
    unit: 'sak',
    stock: 250,
    categorySlug: 'pupuk',
    province: 'Jawa Timur',
    city: 'Surabaya',
    location: 'Surabaya',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
  },
  {
    name: 'Pupuk Daun Cair Multikompleks',
    description: 'Pupuk daun cair lengkap dengan mikro dan makronutrien. Efektif meningkatkan hasil panen hingga 30%.',
    price: 65000,
    unit: 'botol',
    stock: 200,
    categorySlug: 'pupuk',
    province: 'Jawa Barat',
    city: 'Jakarta',
    location: 'Jakarta Timur',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1585436112462-e8e7b50c2de0?w=600&q=80',
  },
  {
    name: 'ZA (Amonium Sulfat) 25kg',
    description: 'Pupuk ZA sumber nitrogen dan sulfur. Cocok untuk padi, jagung, dan sayuran hijau.',
    price: 105000,
    unit: 'sak',
    stock: 280,
    categorySlug: 'pupuk',
    province: 'Lampung',
    city: 'Lampung Tengah',
    location: 'Lampung Tengah',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1625246333195-78d9c38ad449?w=600&q=80',
  },
  {
    name: 'Pupuk Kalium Chlorida 50kg',
    description: 'Pupuk KCL sumber kalium untuk meningkatkan ketahanan tanaman. Untuk berbagai jenis tanaman.',
    price: 145000,
    unit: 'sak',
    stock: 220,
    categorySlug: 'pupuk',
    province: 'Jawa Timur',
    city: 'Malang',
    location: 'Malang',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=600&q=80',
  },
  // HASIL TERNAK PRODUCTS
  {
    name: 'Telur Ayam Kampung Organik',
    description: 'Telur ayam kampung segar organik tanpa pakan sintetis. Warna kuning pekat dan rasa gurih alami.',
    price: 32000,
    unit: 'per 10 butir',
    stock: 400,
    categorySlug: 'ternak',
    province: 'Jawa Barat',
    city: 'Bandung',
    location: 'Lembang, Bandung',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1518492104633-130d0cc84637?w=600&q=80',
  },
  {
    name: 'Daging Sapi Segar Potong',
    description: 'Daging sapi premium segar potong sesuai pesanan. Dari sapi pilihan berkualitas tinggi.',
    price: 185000,
    unit: 'kg',
    stock: 150,
    categorySlug: 'ternak',
    province: 'Jawa Barat',
    city: 'Bandung',
    location: 'Bandung',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1607623814075-e51df1bdc82f?w=600&q=80',
  },
  {
    name: 'Daging Ayam Broiler Segar',
    description: 'Daging ayam broiler segar tanpa antibiotik, langsung dari kandang higienis kami.',
    price: 45000,
    unit: 'kg',
    stock: 300,
    categorySlug: 'ternak',
    province: 'Jawa Timur',
    city: 'Surabaya',
    location: 'Surabaya',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1604503468506-a8da13d82791?w=600&q=80',
  },
  {
    name: 'Susu Segar Perah Langsung',
    description: 'Susu sapi murni tanpa pengawet, perah langsung dari peternakan modern dan higienis.',
    price: 55000,
    unit: 'per 1 liter',
    stock: 250,
    categorySlug: 'ternak',
    province: 'Jawa Barat',
    city: 'Bandung',
    location: 'Lembang, Bandung',
    isFeatured: true,
    image: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?w=600&q=80',
  },
  {
    name: 'Keju Tradisional Bandung',
    description: 'Keju tradisional dibuat dari susu segar, tekstur lembut dan rasa gurih otentik Bandung.',
    price: 95000,
    unit: 'kg',
    stock: 80,
    categorySlug: 'ternak',
    province: 'Jawa Barat',
    city: 'Bandung',
    location: 'Lembang, Bandung',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1589881133595-a3c085cb731d?q=80&w=1365&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
  {
    name: 'Daging Ikan Segar Bandeng',
    description: 'Bandeng segar dari tambak berkualitas, daging putih, gurih dan bebas duri halus.',
    price: 65000,
    unit: 'kg',
    stock: 200,
    categorySlug: 'ternak',
    province: 'Jawa Barat',
    city: 'Indramayu',
    location: 'Indramayu',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1510130387422-82bed34b37e9?w=600&q=80',
  },
  {
    name: 'Telur Bebek Segar',
    description: 'Telur bebek segar kaya nutrisi dan kalori tinggi. Cocok untuk konsumsi dan olahan makanan.',
    price: 28000,
    unit: 'per 5 butir',
    stock: 320,
    categorySlug: 'ternak',
    province: 'Jawa Timur',
    city: 'Gresik',
    location: 'Gresik',
    isFeatured: false,
    image: 'https://images.unsplash.com/photo-1723478447127-c3e652f8fe3d?q=80&w=1740&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D',
  },
]

async function main() {
  console.log('🌱 Seeding database...')

  // Create categories
  const categoryMap: Record<string, string> = {}
  for (const cat of CATEGORIES) {
    const category = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name },
      create: { name: cat.name, slug: cat.slug },
    })
    categoryMap[cat.slug] = category.id
    console.log(`✅ Category: ${cat.name}`)
  }

  // Create demo seller user
  const hashedPassword = await bcrypt.hash('password123', 12)

  const sellerUser = await prisma.user.upsert({
    where: { email: 'petani@hantara.id' },
    update: {},
    create: {
      name: 'Pak Budi Santoso',
      email: 'petani@hantara.id',
      password: hashedPassword,
    },
  })

  const sellerUser2 = await prisma.user.upsert({
    where: { email: 'kebunbuah@hantara.id' },
    update: {},
    create: {
      name: 'Bu Sari Pertiwi',
      email: 'kebunbuah@hantara.id',
      password: hashedPassword,
    },
  })

  // Create buyer demo user
  await prisma.user.upsert({
    where: { email: 'pembeli@hantara.id' },
    update: {},
    create: {
      name: 'Andi Pembeli',
      email: 'pembeli@hantara.id',
      password: hashedPassword,
    },
  })

  console.log('✅ Demo users created (password: password123)')

  // Create seller profiles
  const seller1 = await prisma.sellerProfile.upsert({
    where: { userId: sellerUser.id },
    update: {},
    create: {
      userId: sellerUser.id,
      storeName: 'Kebun Pak Budi',
      description: 'Petani organik berpengalaman 15 tahun di Lembang Bandung. Spesialis sayuran organik.',
      location: 'Lembang, Bandung',
      province: 'Jawa Barat',
      city: 'Bandung',
      phone: '081234567890',
      isVerified: true,
      type: 'FARMER',
    },
  })

  const seller2 = await prisma.sellerProfile.upsert({
    where: { userId: sellerUser2.id },
    update: {},
    create: {
      userId: sellerUser2.id,
      storeName: 'Kebun Buah Bu Sari',
      description: 'Petani buah-buahan segar dari berbagai daerah di Jawa. Kualitas terjamin.',
      location: 'Batu, Malang',
      province: 'Jawa Timur',
      city: 'Malang',
      phone: '082345678901',
      isVerified: true,
      type: 'FARMER',
    },
  })

  console.log('✅ Seller profiles created')

  // Create products
  const vegProducts = PRODUCTS.filter(p => ['sayuran', 'rempah', 'beras-biji', 'umbi-umbian'].includes(p.categorySlug))
  const fruitProducts = PRODUCTS.filter(p => p.categorySlug === 'buah-buahan')
  const otherProducts = PRODUCTS.filter(p => !['sayuran', 'rempah', 'beras-biji', 'umbi-umbian', 'buah-buahan'].includes(p.categorySlug))

  for (const p of vegProducts) {
    const categoryId = categoryMap[p.categorySlug]
    if (!categoryId) continue

    await prisma.product.create({
      data: {
        sellerId: seller1.id,
        categoryId,
        name: p.name,
        description: p.description,
        price: p.price,
        unit: p.unit,
        stock: p.stock,
        location: p.location,
        province: p.province,
        city: p.city,
        isFeatured: p.isFeatured,
        isActive: true,
        images: {
          create: [{ url: p.image, order: 0 }],
        },
      },
    })
    console.log(`✅ Product: ${p.name}`)
  }

  for (const p of fruitProducts) {
    const categoryId = categoryMap[p.categorySlug]
    if (!categoryId) continue

    await prisma.product.create({
      data: {
        sellerId: seller2.id,
        categoryId,
        name: p.name,
        description: p.description,
        price: p.price,
        unit: p.unit,
        stock: p.stock,
        location: p.location,
        province: p.province,
        city: p.city,
        isFeatured: p.isFeatured,
        isActive: true,
        images: {
          create: [{ url: p.image, order: 0 }],
        },
      },
    })
    console.log(`✅ Product: ${p.name}`)
  }

  for (const p of otherProducts) {
    const categoryId = categoryMap[p.categorySlug]
    if (!categoryId) continue

    await prisma.product.create({
      data: {
        sellerId: seller1.id,
        categoryId,
        name: p.name,
        description: p.description,
        price: p.price,
        unit: p.unit,
        stock: p.stock,
        location: p.location,
        province: p.province,
        city: p.city,
        isFeatured: p.isFeatured,
        isActive: true,
        images: {
          create: [{ url: p.image, order: 0 }],
        },
      },
    })
    console.log(`✅ Product: ${p.name}`)
  }

  console.log('\n🎉 Seeding complete!')
  console.log('Demo accounts:')
  console.log('  Seller: petani@hantara.id / password123')
  console.log('  Seller: kebunbuah@hantara.id / password123')
  console.log('  Buyer:  pembeli@hantara.id / password123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
