const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { PrismaClient } = require('@prisma/client');
require('dotenv').config();

const prisma = new PrismaClient();

function getEncryptionKey() {
  const secret = process.env.TOKEN_ENCRYPTION_SECRET || 'veltrix_hub_32_byte_aes_secret_key_prod!';
  return crypto.createHash('sha256').update(secret).digest();
}

function encryptToken(token) {
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-gcm', getEncryptionKey(), iv);
  let encrypted = cipher.update(token, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const authTag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${authTag}:${encrypted}`;
}

async function main() {
  const postsPath = path.join(__dirname, '..', 'content', 'linkedin_posts.json');
  const posts = JSON.parse(fs.readFileSync(postsPath, 'utf8'));
  console.log(`Loaded ${posts.length} LinkedIn posts.`);

  const org = await prisma.organization.findFirst({
    where: { slug: 'veltrix-hub' }
  });
  const organizationId = org ? org.id : '6af6da8935b48c1e048e7a5a';

  const handle = 'AgbajeAbiodunKayode';
  const displayName = 'Agbaje Abiodun Kayode | Frontend Engineer';
  const tokenPayload = JSON.stringify({
    handle,
    displayName,
    brand: 'Veltrix Hub',
    location: 'Osogbo, Osun State, Nigeria',
    connectionMode: 'BUFFER_AND_ASSISTED_PUBLISHING',
    connectedAt: new Date().toISOString()
  });
  const encryptedToken = encryptToken(tokenPayload);

  let socialAccount = await prisma.socialAccount.findFirst({
    where: {
      organizationId,
      accountId: `linkedin_${handle}`
    }
  });

  if (!socialAccount) {
    socialAccount = await prisma.socialAccount.create({
      data: {
        organizationId,
        provider: 'LINKEDIN',
        accountId: `linkedin_${handle}`,
        accountName: 'Agbaje Abiodun Kayode (LinkedIn)',
        encryptedToken,
        isActive: true
      }
    });
    console.log('Created LinkedIn SocialAccount:', socialAccount.id);
  } else {
    await prisma.socialAccount.update({
      where: { id: socialAccount.id },
      data: {
        provider: 'LINKEDIN',
        accountName: 'Agbaje Abiodun Kayode (LinkedIn)',
        encryptedToken,
        isActive: true
      }
    });
    console.log('Updated LinkedIn SocialAccount:', socialAccount.id);
  }

  const page = await prisma.socialPage.upsert({
    where: {
      organizationId_pageId: {
        organizationId,
        pageId: handle
      }
    },
    update: {
      pageName: displayName,
      pageCategory: 'LINKEDIN_PROFILE',
      encryptedToken,
      isActive: true,
      lastSyncedAt: new Date()
    },
    create: {
      organizationId,
      socialAccountId: socialAccount.id,
      pageId: handle,
      pageName: displayName,
      pageCategory: 'LINKEDIN_PROFILE',
      fanCount: 0,
      encryptedToken,
      isActive: true,
      lastSyncedAt: new Date()
    }
  });

  console.log(`LINKEDIN_SOCIAL_PAGE_ID=${page.id}`);

  // Remove any previously scheduled LinkedIn posts so sync stays clean & exact
  const cleared = await prisma.scheduledPost.deleteMany({
    where: {
      socialPageId: page.id,
      status: 'SCHEDULED'
    }
  });
  console.log(`Cleared ${cleared.count} prior scheduled LinkedIn posts.`);

  // Insert all 56 posts in parallel batches
  let createdCount = 0;
  for (const p of posts) {
    const scheduledFor = new Date(p.scheduled_for_utc);
    await prisma.scheduledPost.create({
      data: {
        organizationId,
        socialPageId: page.id,
        caption: p.text.trim(),
        mediaUrls: [],
        scheduledFor,
        status: 'SCHEDULED'
      }
    });
    createdCount++;
  }

  console.log(`Finished LinkedIn DB sync! Created: ${createdCount} scheduled posts.`);
}

main()
  .catch((err) => {
    console.error('LinkedIn sync error:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
