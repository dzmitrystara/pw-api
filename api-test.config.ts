import dotenv from 'dotenv';
import path from 'path';
dotenv.config({ path: path.resolve(__dirname, '.env') });

const processENV = process.env.TEST_ENV
const env = processENV || 'dev'
console.log('Test environment:' + env)

const config = {
    apiUrl: 'https://conduit-api.bondaracademy.com/api/',
    testUserEmail: 'testaqapwuser@test.com',
    testUserPassword: 'welocme123',
}

if (env === 'qa') {
    config.testUserEmail = 'testaqapwuser@test.com'
    config.testUserPassword = 'welocme123'
} else if (env === 'prod') {
    if (!process.env.PROD_USERNAME || !process.env.PROD_PASSWORD) {
        throw new Error('PROD_USERNAME and PROD_PASSWORD must be set');
    }
    config.testUserEmail = process.env.PROD_USERNAME
    config.testUserPassword = process.env.PROD_PASSWORD
}

export { config };