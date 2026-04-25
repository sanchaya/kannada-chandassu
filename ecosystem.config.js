module.exports = {
  apps: [
    {
      name: 'kannada-chandassu',
      script: './server.js',
      cwd: '/var/www/chandassu',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        PORT: 4173,
      },
    },
  ],
};
