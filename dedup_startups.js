const { PrismaClient } = require('./backend/node_modules/@prisma/client');
const p = new PrismaClient();

async function deduplicate() {
  // Find all startups sorted by creation date
  const all = await p.startup.findMany({
    where: { ownerId: 'founder-1' },
    orderBy: { createdAt: 'asc' }
  });
  
  console.log(`Found ${all.length} startups for founder-1`);
  all.forEach(s => console.log(' -', s.id, s.companyName, s.createdAt));
  
  if (all.length > 1) {
    // Keep the first (oldest), delete the rest
    const toDelete = all.slice(1).map(s => s.id);
    console.log(`\nDeleting ${toDelete.length} duplicates:`, toDelete);
    
    await p.startup.deleteMany({
      where: { id: { in: toDelete } }
    });
    
    console.log('✅ Duplicates removed.');
  } else {
    console.log('No duplicates found.');
  }
  
  await p.$disconnect();
}

deduplicate().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
