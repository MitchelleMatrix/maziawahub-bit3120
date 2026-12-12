
const request = require('supertest');
const app = require('../server');
const db = require('../config/db');
const jwt = require('jsonwebtoken');

jest.mock('../config/db', () => ({
    query: jest.fn()
}));

describe('POST /api/deliveries', () => {
    let token;

    beforeAll(() => {
        process.env.JWT_SECRET = 'testsecret';

        token = jwt.sign(
            { id: 1, role: 'farmer' },
            process.env.JWT_SECRET
        );
    });

    beforeEach(() => {
        jest.clearAllMocks();
    });

    test('should reject request without token', async () => {
        const response = await request(app)
            .post('/api/deliveries')
            .send({ litres: 20 });

        expect(response.statusCode).toBe(401);
    });

    test('should reject request with missing litres', async () => {
        const response = await request(app)
            .post('/api/deliveries')
            .set('Authorization', `Bearer ${token}`)
            .send({});

        expect(response.statusCode).toBe(400);
    });

    test('should return 404 for non-existent farmer', async () => {
        db.query.mockImplementation((sql, params, callback) => {
            callback(null, []);
        });

        const response = await request(app)
            .post('/api/deliveries')
            .set('Authorization', `Bearer ${token}`)
            .send({
                farmer_id: 999,
                litres: 20
            });

        expect(response.statusCode).toBe(404);
    });

test('should successfully record a milk delivery', async () => {
    db.query.mockImplementation((sql, params, callback) => {
        if (sql.includes('SELECT')) {
            callback(null, [{ farmer_id: 1 }]);
        } else {
            callback(null, { insertId: 1 });
        }
    });

    const response = await request(app)
        .post('/api/deliveries')
        .set('Authorization', `Bearer ${token}`)
        .send({
            farmer_id: 1,
            litres: 20,
            delivery_date: '2026-12-12'
        });

    expect(response.statusCode).toBe(201);
    expect(response.body.message).toBe('Delivery recorded successfully.');
});

});
