const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function main() {
  try {
    // 1. Ensure user radhilnarula1@gmail.com exists
    const user = await p.user.upsert({
      where: { email: 'radhilnarula1@gmail.com' },
      update: { role: 'INVESTOR' },
      create: {
        id: 'radhilnarula1@gmail.com',
        email: 'radhilnarula1@gmail.com',
        name: 'Radhil Narula',
        role: 'INVESTOR'
      }
    });
    console.log('User radhilnarula1@gmail.com ready:', user.id);

    // 2. Ensure founder for Lattafa Perfumes exists
    const lattafaFounder = await p.user.upsert({
      where: { email: 'founder@lattafa.com' },
      update: { name: 'Dr. Tariq Lattafa' },
      create: {
        id: 'founder-lattafa',
        email: 'founder@lattafa.com',
        name: 'Dr. Tariq Lattafa',
        role: 'FOUNDER'
      }
    });
    console.log('Lattafa Founder ready:', lattafaFounder.id);

    // 3. Ensure Lattafa Perfumes startup exists in DB
    const lattafaStartup = await p.startup.upsert({
      where: { id: '737083bf-46d4-43ed-988b-8df8b69c7c3f' },
      update: {
        ownerId: 'founder-lattafa',
        companyName: 'Lattafa Perfumes',
        tagline: 'Where Elegance Finds Its Scent',
        industry: 'Fragrance & E-Commerce',
        description: 'Lattafa Perfumes is an Arabian luxury fragrance house offering long-lasting oriental and artisanal scents.',
        problem: 'Luxury fragrance market dominated by legacy brands with high price barriers.',
        solution: 'Direct-to-consumer luxury Arabian perfumes at accessible price points.',
        marketSize: '$60B Global Perfume Market',
        businessModel: 'D2C E-Commerce & Wholesale Distribution',
        revenue: 1000000,
        traction: '$12M Annual Run Rate across UAE & international D2C hubs',
        fundingStage: 'SEED',
        amountRaising: 1000000,
        valuationCap: 5000000,
        geography: 'Dubai, UAE',
        isPublished: true,
        readinessScore: 98
      },
      create: {
        id: '737083bf-46d4-43ed-988b-8df8b69c7c3f',
        ownerId: 'founder-lattafa',
        companyName: 'Lattafa Perfumes',
        tagline: 'Where Elegance Finds Its Scent',
        industry: 'Fragrance & E-Commerce',
        description: 'Lattafa Perfumes is an Arabian luxury fragrance house offering long-lasting oriental and artisanal scents.',
        problem: 'Luxury fragrance market dominated by legacy brands with high price barriers.',
        solution: 'Direct-to-consumer luxury Arabian perfumes at accessible price points.',
        marketSize: '$60B Global Perfume Market',
        businessModel: 'D2C E-Commerce & Wholesale Distribution',
        revenue: 1000000,
        traction: '$12M Annual Run Rate across UAE & international D2C hubs',
        fundingStage: 'SEED',
        amountRaising: 1000000,
        valuationCap: 5000000,
        geography: 'Dubai, UAE',
        isPublished: true,
        readinessScore: 98
      }
    });
    console.log('Lattafa Perfumes Startup ready:', lattafaStartup.id);

  } catch (err) {
    console.error('Seed error:', err);
  } finally {
    await p.$disconnect();
  }
}

main();
