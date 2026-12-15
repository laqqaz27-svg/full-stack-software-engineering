// Keep automated tests separate from the development database.
process.env.MONGODB_DB_NAME = 'community_platform_test';