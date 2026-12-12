# MaziwaHub – Dairy Cooperative Management System

## Project Description
MaziwaHub is a web-based dairy cooperative management system developed for Elgon Valley Dairy Cooperative. It uses Node.js, Express.js and MySQL to support milk delivery recording and certificate uploads.

## Technologies Used
- Node.js
- Express.js
- MySQL (Aiven Cloud)
- JavaScript
- Jest and Supertest
- Multer
- JSON Web Tokens (JWT)

## Project Setup

### 1. Clone the repository
```bash
git clone https://github.com/MitchelleMatrix/maziawahub-bit3120.git
cd maziawahub-bit3120
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root and add:

```env
DB_HOST=your_database_host
DB_USER=your_database_user
DB_PASSWORD=your_database_password
DB_NAME=your_database_name
DB_PORT=your_database_port
JWT_SECRET=your_secret_key
```

Use your actual database credentials. Never upload the `.env` file to GitHub.

### 4. Database SSL certificate
Place the Aiven CA certificate at:

```text
certificates/ca.pem
```

### 5. Start the application
```bash
npm start
```

The server runs on port 3000 by default.

### 6. Health Check
Visit:

```text
http://localhost:3000/health
```

Expected response:

```json
{
  "status": "ok"
}
```

## Testing

Run automated tests using:

```bash
npm test
```

## Certificate Uploads

The system supports PDF, JPG and PNG certificate uploads, with a maximum file size of 2 MB. Uploaded files are stored in the `uploads` directory.

## Security
- Environment variables are used to protect sensitive configuration.
- JWT is used for authentication.
- Database queries use parameterized placeholders where implemented.
- `.env` and `node_modules` are excluded from Git using `.gitignore`.

## Repository
https://github.com/MitchelleMatrix/maziawahub-bit3120
