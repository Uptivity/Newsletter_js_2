const FALLBACK_TITLES = [
  'Your Weekly Business Update',
  'Industry Insights & Updates',
  "What's New This Week",
  'Business Solutions Spotlight',
  'Weekly Newsletter Update',
  'Latest News & Updates',
  'This Week in Business',
  'Your Business Update',
  'Weekly Highlights',
  'Business News Roundup',
];

const FALLBACK_BLURBS = [
  "Stay informed with the latest business insights and product updates designed to help your organization thrive.",
  'Discover new solutions and strategies to streamline your business operations and boost productivity.',
  'Get the latest updates on tools and services that can transform how your business operates.',
  'Learn about innovative solutions designed to solve common business challenges and drive growth.',
  'Stay ahead of the curve with insights into the latest business tools and industry trends.',
  'Explore new ways to enhance your business efficiency and achieve better results.',
  "Get practical insights and updates to help your business stay competitive in today's market.",
];

const PRODUCT_CONTENT_TEMPLATES = {
  JustSell: {
    problem:
      'Managing both retail and wholesale operations across multiple channels is complex and time-consuming',
    solution:
      'JustSell provides a unified e-commerce platform that handles both B2B and B2C transactions, with synchronized inventory and customer management.',
    benefits: [
      'Unified platform for all sales channels',
      'Custom pricing for wholesale customers',
      'Real-time inventory synchronization',
    ],
  },
  MaintainPad: {
    problem:
      'Reactive maintenance leads to unexpected breakdowns, costly repairs, and operational downtime',
    solution:
      'MaintainPad enables proactive maintenance scheduling and asset management to prevent breakdowns before they occur.',
    benefits: [
      'Preventive maintenance scheduling',
      'Asset tracking and history',
      'Reduced downtime and costs',
    ],
  },
  Keyzi: {
    problem:
      'Traditional key management systems lack accountability and create security risks when keys go missing',
    solution:
      'Keyzi provides smart key tracking with digital records of who accessed what keys and when.',
    benefits: ['Smart key tracking', 'Digital accountability records', 'Enhanced security and compliance'],
  },
  Delivity: {
    problem:
      'Managing deliveries and logistics without real-time visibility leads to delays and customer complaints',
    solution:
      'Delivity offers live tracking, route optimization, and automated customer updates for seamless delivery management.',
    benefits: ['Real-time delivery tracking', 'Optimized routing', 'Automated customer notifications'],
  },
  Chekki: {
    problem:
      'Paper-based inspections and checklists are inefficient, error-prone, and difficult to track',
    solution:
      'Chekki digitizes inspections and checklists with mobile-friendly forms and instant reporting capabilities.',
    benefits: ['Digital inspection forms', 'Photo documentation', 'Instant compliance reporting'],
  },
};

export function getFallbackBasicNewsletter(topic = 'Business Updates', wordCount = 150) {
  const base = FALLBACK_BLURBS[Math.floor(Math.random() * FALLBACK_BLURBS.length)];
  let blurb = base;
  if (wordCount <= 100) {
    const dot = base.indexOf('.');
    blurb = dot !== -1 ? base.slice(0, dot + 1) : `${base.slice(0, 80)}...`;
  } else if (wordCount >= 250) {
    const extra =
      ' Our comprehensive solutions are designed to streamline operations, reduce costs, and drive sustainable growth for businesses of all sizes. Stay connected for regular updates, insights, and exclusive offers.';
    blurb = base + extra;
  }
  return {
    title: FALLBACK_TITLES[Math.floor(Math.random() * FALLBACK_TITLES.length)],
    blurb,
    topic,
  };
}

export function getFallbackProblemSolution(productName) {
  const t = PRODUCT_CONTENT_TEMPLATES[productName];
  if (t) {
    const content = `# How ${productName} Solves Your Business Challenges\n\n## The Problem\n${t.problem}\n\n## The Solution  \n${t.solution}\n\n## Key Benefits\n${t.benefits.map((b) => `• ${b}`).join(' ')}\n\nReady to transform your business operations? Discover how ${productName} can help you achieve better results with less effort.\n\n[Learn More About ${productName}]`;
    return { newsletter_content: content, problem: t.problem, product: productName };
  }
  return {
    newsletter_content: `# Discover ${productName}\n\nTransform your business operations with ${productName} - a comprehensive solution designed to address your key challenges and drive growth.\n\n## Why Choose ${productName}?\n• Streamlined operations\n• Improved efficiency  \n• Better results\n• Professional support\n\nReady to learn more? Contact us to discover how ${productName} can benefit your organization.\n\n[Get Started Today]`,
    problem: 'Business operations need optimization and improvement',
    product: productName,
  };
}

export function getFallbackOfferNewsletter(productName, discountPercent = 20) {
  const content = `# Limited Time Offer: ${discountPercent}% Off ${productName}!\n\nDon't miss this exclusive opportunity to save ${discountPercent}% on ${productName} - the business solution that's transforming how organizations operate.\n\n## Why Act Now?\n• Limited time offer\n• Immediate savings\n• Full access to all features\n• Professional support included\n\n## What You Get:\n• Complete ${productName} solution\n• Professional setup and support\n• Training and documentation\n• Ongoing maintenance and updates\n\nThis offer won't last long! Take advantage of these savings and start transforming your business today.\n\n[Claim Your ${discountPercent}% Discount Now]`;
  return { newsletter_content: content, discount_percent: discountPercent, product: productName };
}

export function getFallbackReengagementNewsletter(productName = null) {
  let content;
  if (productName) {
    content = `# We Miss You!\n\nIt's been a while since we've connected, and we wanted to reach out to see how things are going with your business operations.\n\n## What's New with ${productName}?\nWe've been busy improving ${productName} with new features and enhancements that make it even more powerful and user-friendly.\n\n## Recent Updates:\n• Enhanced performance and reliability\n• New features based on customer feedback\n• Improved user interface\n• Better integration capabilities\n\n## Ready to Reconnect?\nWe'd love to show you what's new and help you get the most value from ${productName}. Our team is here to support you every step of the way.\n\n[Let's Reconnect - Schedule a Call]`;
  } else {
    content = `# We Miss You!\n\nIt's been a while since we've connected, and we wanted to reach out to see how your business is doing.\n\n## What We've Been Up To\nWe've been working hard to improve our solutions and add new features that help businesses like yours operate more efficiently.\n\n## Why Reconnect?\n• Access to new features and improvements\n• Professional support and guidance\n• Exclusive offers and updates\n• Community of successful businesses\n\n## Let's Get Back in Touch\nWe'd love to hear about your current challenges and show you how our solutions can help. Our team is ready to support your success.\n\n[Reconnect With Us Today]`;
  }
  return { newsletter_content: content, type: 're-engagement', product: productName };
}

