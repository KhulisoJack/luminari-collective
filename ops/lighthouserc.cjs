module.exports = {
  ci: {
    collect: {
      startServerCommand: 'node ops/audit-server.mjs',
      startServerReadyPattern: 'Audit server ready',
      url: ['http://127.0.0.1:4178/', 'http://127.0.0.1:4178/services/', 'http://127.0.0.1:4178/contact/'],
      numberOfRuns: 3,
      settings: { onlyCategories: ['performance', 'accessibility', 'seo', 'best-practices'] },
    },
    assert: {
      assertions: {
        'categories:performance': ['error', { minScore: 0.95 }],
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'categories:best-practices': ['error', { minScore: 0.95 }],
        'categories:seo': ['error', { minScore: 0.95 }],
        'first-contentful-paint': ['error', { maxNumericValue: 1999 }],
      },
    },
    upload: { target: 'filesystem', outputDir: './audit-results' },
  },
}
