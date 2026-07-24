const { PrismaClient } = require('@prisma/client');
const p = new PrismaClient();

async function deduplicate() {
  const all = await p.startup.findMany({
    where: { companyName: 'QuantumFlow AI' },
    orderBy: { createdAt: 'asc' }
  });
  
  console.log(`Found ${all.length} startups named QuantumFlow AI`);
  all.forEach(s => console.log(' -', s.id, s.companyName, s.createdAt));
  
  if (all.length > 1) {
    const toDelete = all.slice(1).map(s => s.id);
    console.log(`\nDeleting ${toDelete.length} duplicates:`, toDelete);
    
    await p.startup.deleteMany({
      where: { id: { in: toDelete } }
    });
    
    console.log('✅ Duplicates removed successfully.');
  } else {
    console.log('No duplicates found.');
  }
  
  await p.$disconnect();
}

deduplicate().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
