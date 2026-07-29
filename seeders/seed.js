import { sequelize, User, Post, Category, Project } from '../models/index.js';

const seedData = async () => {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synced');

    const admin = await User.create({
      username: 'admin',
      email: 'admin@vietnamdecoded.com',
      password: 'admin123',
      role: 'admin',
      bio: 'Founder of Vietnam Decoded'
    });

    const c1 = await Category.create({ name: 'Brands' });
    const c2 = await Category.create({ name: 'People' });
    const c3 = await Category.create({ name: 'Business' });
    const c4 = await Category.create({ name: 'Culture' });

    const p1 = await Post.create({
      title: 'From Dalat to Paris: Can Vietnamese Tea Go Global?',
      content: '<p>Vietnam has a rich history of tea cultivation...</p><p>The journey from local farms in Dalat to international markets is fraught with challenges.</p><p>However, recent efforts by passionate entrepreneurs are starting to bear fruit.</p>',
      excerpt: 'Exploring the potential of Vietnamese tea on the global stage.',
      status: 'published',
      readTime: '5 min read',
      userId: admin.id
    });
    await p1.addCategory(c1);

    const p2 = await Post.create({
      title: 'Behind the Brand: The Story of a Vietnamese Pottery Founder',
      content: '<p>Bat Trang pottery is famous worldwide, but what about the new generation?</p><p>We sit down with a founder who is redefining traditional ceramics.</p><p>Their story is one of resilience and creativity.</p>',
      excerpt: 'An interview with an innovative pottery entrepreneur.',
      status: 'published',
      readTime: '6 min read',
      userId: admin.id
    });
    await p2.addCategory(c2);

    const p3 = await Post.create({
      title: 'Why Vietnamese Brands Struggle to Expand Internationally?',
      content: '<p>Despite having high-quality products, many Vietnamese brands fail abroad.</p><p>We analyze the common pitfalls such as marketing and packaging.</p><p>Learning from these mistakes is crucial for future success.</p>',
      excerpt: 'Analyzing the challenges faced by local brands going global.',
      status: 'published',
      readTime: '7 min read',
      userId: admin.id
    });
    await p3.addCategory(c3);

    const p4 = await Post.create({
      title: 'The Rise of Vietnamese Coffee Culture',
      content: '<p>Coffee is more than a drink in Vietnam; it is a lifestyle.</p><p>From street-side stalls to high-end cafes, the culture is evolving.</p><p>We explore the unique flavors and brewing methods that define it.</p>',
      excerpt: 'A deep dive into the vibrant coffee scene in Vietnam.',
      status: 'published',
      readTime: '4 min read',
      userId: admin.id
    });
    await p4.addCategory(c4);

    const p5 = await Post.create({
      title: 'Hanoi\'s Hidden Artisans: Preserving Traditional Crafts',
      content: '<p>In the narrow alleys of Hanoi, artisans are keeping old traditions alive.</p><p>From silk weaving to silver carving, their skills are unmatched.</p><p>But the modern world poses a threat to these ancient crafts.</p>',
      excerpt: 'Discovering the unsung heroes of Vietnamese traditional crafts.',
      status: 'published',
      readTime: '8 min read',
      userId: admin.id
    });
    await p5.addCategory(c2);

    const p6 = await Post.create({
      title: 'Vietnam\'s Tech Startup Ecosystem: A 2024 Overview',
      content: '<p>The tech scene in Vietnam is booming with new startups emerging daily.</p><p>Investors are pouring money into e-commerce, fintech, and more.</p><p>What does the future hold for this dynamic ecosystem?</p>',
      excerpt: 'A comprehensive look at the rapidly growing tech landscape in Vietnam.',
      status: 'published',
      readTime: '6 min read',
      userId: admin.id
    });
    await p6.addCategory(c3);

    await Project.create({
      name: 'Vietnam Decoded',
      description: 'A platform for storytelling and cross-cultural connection',
      displayOrder: 1
    });

    await Project.create({
      name: 'Run by Linh',
      description: 'Marketing training & consulting for SMEs & startups',
      displayOrder: 2
    });

    await Project.create({
      name: 'VTVLive',
      description: 'International market-entry strategy for interactive TV technology',
      displayOrder: 3
    });

    console.log('Seeding completed');
    process.exit();
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
};

seedData();
