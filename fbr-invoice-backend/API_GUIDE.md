# FBR Invoicing Backend - API Documentation

This guide provides details for all available APIs in the system.

**Total APIs:** 14

---

## 🗝️ Authentication & Security
All APIs (except Login) require a **JWT Token** in the header.

| Header | Value |
| :--- | :--- |
| **Authorization** | `Bearer <your_jwt_token>` |
| **Content-Type** | `application/json` |

---

## 1. Auth Module (1 API)

### 🟢 Login
- **Endpoint**: `POST /auth/login`
- **Description**: Authenticate and get a JWT token.
- **Body**:
```json
{
  "email": "admin@fbr.gov.pk",
  "password": "admin123"
}
```

---

## 2. Users Module (2 APIs)

### 🔵 Create User (Admin Only)
- **Endpoint**: `POST /users`
- **Body**:
```json
{
  "full_name": "Hamza Ali",
  "email": "hamza@example.com",
  "password": "securepassword",
  "role": "ACCOUNTANT" 
}
```

### 🔵 List All Users
- **Endpoint**: `GET /users`

---

## 3. Invoices Module (5 APIs)

### 🔵 Create Invoice
- **Endpoint**: `POST /invoices`
- **Body**:
```json
{
  "invoice_number": "INV-2024-001",
  "invoice_date": "2024-02-14",
  "invoice_type": "standard",
  "sale_type": "taxable",
  "buyer_name": "Customer Name",
  "buyer_strn": "1234567890123",
  "buyer_type": "unregistered",
  "destination_province": "Punjab",
  "offline_flag": true,
  "items": [
    {
      "hs_code": "1234.56.78",
      "product_name": "Sample Product",
      "uom": "Each",
      "quantity": 2,
      "unit_price": 500,
      "tax_rate": 18
    }
  ]
}
```


### 🔵 List Invoices (with Filters)
- **Endpoint**: `GET /invoices`
- **Query Params**: `?startDate=2024-01-01&endDate=2024-02-28&status=PENDING`

### 🔵 View Single Invoice
- **Endpoint**: `GET /invoices/:id`

### 🔵 Update Invoice
- **Endpoint**: `PATCH /invoices/:id`
- **Note**: Only works if invoice is NOT VALIDATED yet.

### 🔵 Delete Invoice
- **Endpoint**: `DELETE /invoices/:id`

---

## 4. FBR Sync Module (3 APIs)

### 🟠 Process Manual Sync
- **Endpoint**: `POST /sync/process/:invoiceId`
- **Description**: Manually trigger FBR submission for one invoice.

### 🟠 Retry All Failed
- **Endpoint**: `POST /retry-failed`
- **Description**: Retry all invoices in QUEUED or FAILED status.

### 🟠 View Sync Queue
- **Endpoint**: `GET /sync/queue`
- **Query Params**: `?status=FAILED&page=1&limit=10`

---

## 5. Annex-C Module (3 APIs)

### 📑 Get Tax Report
- **Endpoint**: `GET /annex-c?period=YYYY-MM`
- **Description**: Dynamic report for a specific tax month.

### 📑 Export to Excel
- **Endpoint**: `GET /annex-c/export-excel?period=YYYY-MM`

### 📑 Export to PDF
- **Endpoint**: `GET /annex-c/export-pdf?period=YYYY-MM`

---

## 🚀 How to Test
1. Start the server: `npm run start:dev`
2. Open **Postman** or **Insomnia**.
3. Call `POST /auth/login` with default credentials.
4. Copy the `access_token`.
5. For all other calls, add `Authorization` header with `Bearer <token>`.
